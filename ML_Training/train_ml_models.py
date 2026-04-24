#!/usr/bin/env python3
"""
train_ml_models.py - Optimized ML training for ticket priority prediction.

Performs:
1. Loading and cleaning the labeled dataset (removes noise, very short tweets)
2. Stratified sampling to a manageable size (default 100k rows)
3. Training on engineered features (handcrafted) and raw text (TF-IDF)
4. Comparing Logistic Regression and Random Forest
5. Saving the best model (by F1 score) and required vectorizer/feature list
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, f1_score, roc_auc_score
import joblib
import time
import warnings
from pathlib import Path

warnings.filterwarnings("ignore")

# ------------------------------
# CONFIGURATION (adjust as needed)
# ------------------------------
SAMPLE_SIZE = 100_000          # number of rows to use for training (set to None for all)
TEST_SIZE = 0.2                # proportion for test set
RANDOM_STATE = 42
TFIDF_MAX_FEATURES = 5000      # reduce if memory is tight
ENGINEERED_FEATURES = [         # columns expected in the CSV
    'text_length', 'word_count', 'exclamation_count',
    'caps_ratio', 'sentiment', 'has_question', 'urgency_keyword_count'
]
TEXT_COLUMN = 'text'
TARGET_COLUMN = 'priority'

# ------------------------------
# 1. LOAD AND CLEAN DATA
# ------------------------------
print("=" * 60)
print("STEP 1: Loading and cleaning data")
print("=" * 60)

df = pd.read_csv('data/inbound_labeled.csv', low_memory=False)
print(f"Original dataset size: {len(df):,} rows")

# Drop rows with missing essential columns
df = df.dropna(subset=[TEXT_COLUMN, TARGET_COLUMN] + ENGINEERED_FEATURES)
print(f"After dropping nulls: {len(df):,} rows")

# Remove very short, uninformative tweets (noise reduction)
def is_meaningful(text):
    text = str(text).strip()
    words = text.split()
    if len(words) < 4:
        # Keep only if it contains urgency keywords
        urgent_indicators = ['refund', 'cancel', 'broken', 'down', 'help',
                             'error', 'fail', 'urgent', 'asap', 'blocked', 'stolen']
        return any(kw in text.lower() for kw in urgent_indicators)
    return True

df['keep'] = df[TEXT_COLUMN].apply(is_meaningful)
df_clean = df[df['keep'] == True].drop(columns=['keep'])
print(f"After removing uninformative short tweets: {len(df_clean):,} rows")

# ------------------------------
# 2. STRATIFIED SAMPLING (if SAMPLE_SIZE is set)
# ------------------------------
if SAMPLE_SIZE and SAMPLE_SIZE < len(df_clean):
    print(f"\nStratified sampling to {SAMPLE_SIZE:,} rows...")
    # Calculate how many from each class to keep the same ratio
    class_counts = df_clean[TARGET_COLUMN].value_counts()
    sample_per_class = {
        cls: int(SAMPLE_SIZE * count / len(df_clean))
        for cls, count in class_counts.items()
    }
    # Ensure at least 1 sample per class
    sample_per_class = {cls: max(1, n) for cls, n in sample_per_class.items()}
    
    sampled_dfs = []
    for cls, n in sample_per_class.items():
        cls_df = df_clean[df_clean[TARGET_COLUMN] == cls]
        sampled = cls_df.sample(n=min(n, len(cls_df)), random_state=RANDOM_STATE)
        sampled_dfs.append(sampled)
    df_model = pd.concat(sampled_dfs).sample(frac=1, random_state=RANDOM_STATE)  # shuffle
    print(f"Sampled dataset size: {len(df_model):,} rows")
    print(f"Urgent ratio in sample: {df_model[TARGET_COLUMN].mean():.2%}")
else:
    df_model = df_clean
    print(f"Using full dataset: {len(df_model):,} rows")

# ------------------------------
# 3. SPLIT TRAIN/TEST
# ------------------------------
print("\n" + "=" * 60)
print("STEP 2: Train/test split")
print("=" * 60)

X_text = df_model[TEXT_COLUMN]
X_eng = df_model[ENGINEERED_FEATURES]
y = df_model[TARGET_COLUMN]

X_text_train, X_text_test, y_train, y_test = train_test_split(
    X_text, y, test_size=TEST_SIZE, random_state=RANDOM_STATE, stratify=y
)
_, X_eng_test, _, _ = train_test_split(
    X_eng, y, test_size=TEST_SIZE, random_state=RANDOM_STATE, stratify=y
)
# For engineered features, we need the training set as well
X_eng_train = X_eng.loc[X_text_train.index]

print(f"Train size: {len(y_train):,} | Test size: {len(y_test):,}")

# ------------------------------
# 4. VECTORIZE RAW TEXT (TF-IDF)
# ------------------------------
print("\n" + "=" * 60)
print("STEP 3: TF-IDF vectorization (raw text)")
print("=" * 60)

start = time.time()
vectorizer = TfidfVectorizer(
    max_features=TFIDF_MAX_FEATURES,
    stop_words='english',
    ngram_range=(1, 2)
)
X_text_train_vec = vectorizer.fit_transform(X_text_train)
X_text_test_vec = vectorizer.transform(X_text_test)
print(f"TF-IDF shape: {X_text_train_vec.shape}")
print(f"Time: {time.time() - start:.2f} seconds")

# ------------------------------
# 5. TRAIN MODELS ON ENGINEERED FEATURES
# ------------------------------
print("\n" + "=" * 60)
print("STEP 4: Training on ENGINEERED features")
print("=" * 60)

models = {
    'Logistic Regression': LogisticRegression(max_iter=1000, random_state=RANDOM_STATE),
    'Random Forest': RandomForestClassifier(n_estimators=100, random_state=RANDOM_STATE, n_jobs=-1)
}

eng_results = {}
for name, model in models.items():
    print(f"\n👉 Training {name}...")
    start_time = time.time()
    model.fit(X_eng_train, y_train)
    train_time = time.time() - start_time

    y_pred = model.predict(X_eng_test)
    y_proba = model.predict_proba(X_eng_test)[:, 1] if hasattr(model, "predict_proba") else None

    acc = accuracy_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    roc = roc_auc_score(y_test, y_proba) if y_proba is not None else None

    eng_results[name] = {
        'model': model,
        'accuracy': acc,
        'f1': f1,
        'roc_auc': roc,
        'train_time': train_time
    }
    print(f"   Accuracy: {acc:.4f} | F1: {f1:.4f} | ROC-AUC: {roc:.4f} | Train time: {train_time:.2f}s")

# ------------------------------
# 6. TRAIN MODELS ON RAW TEXT (TF-IDF)
# ------------------------------
print("\n" + "=" * 60)
print("STEP 5: Training on RAW TEXT (TF-IDF)")
print("=" * 60)

raw_results = {}
for name, model in models.items():
    print(f"\n👉 Training {name} on raw text...")
    start_time = time.time()
    model.fit(X_text_train_vec, y_train)
    train_time = time.time() - start_time

    y_pred = model.predict(X_text_test_vec)
    y_proba = model.predict_proba(X_text_test_vec)[:, 1] if hasattr(model, "predict_proba") else None

    acc = accuracy_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    roc = roc_auc_score(y_test, y_proba) if y_proba is not None else None

    raw_results[name] = {
        'model': model,
        'accuracy': acc,
        'f1': f1,
        'roc_auc': roc,
        'train_time': train_time
    }
    print(f"   Accuracy: {acc:.4f} | F1: {f1:.4f} | ROC-AUC: {roc:.4f} | Train time: {train_time:.2f}s")

# ------------------------------
# 7. COMPARE AND SELECT BEST MODEL (by F1 score)
# ------------------------------
print("\n" + "=" * 60)
print("STEP 6: Final comparison")
print("=" * 60)

comparison_rows = []
for name in models.keys():
    comparison_rows.append({
        'Model': name,
        'Features': 'Engineered',
        'Accuracy': eng_results[name]['accuracy'],
        'F1': eng_results[name]['f1'],
        'ROC-AUC': eng_results[name]['roc_auc'],
        'Train Time (s)': eng_results[name]['train_time']
    })
    comparison_rows.append({
        'Model': name,
        'Features': 'Raw Text (TF-IDF)',
        'Accuracy': raw_results[name]['accuracy'],
        'F1': raw_results[name]['f1'],
        'ROC-AUC': raw_results[name]['roc_auc'],
        'Train Time (s)': raw_results[name]['train_time']
    })

comp_df = pd.DataFrame(comparison_rows)
print(comp_df.to_string(index=False))

# Select best by F1 (balance of precision/recall)
best_idx = comp_df['F1'].idxmax()
best_row = comp_df.loc[best_idx]
print(f"\n🏆 Best model: {best_row['Model']} with {best_row['Features']} features (F1 = {best_row['F1']:.4f})")

# Retrieve the actual model object
if best_row['Features'] == 'Engineered':
    best_model = eng_results[best_row['Model']]['model']
    feature_list = ENGINEERED_FEATURES
    is_raw_text = False
else:
    best_model = raw_results[best_row['Model']]['model']
    feature_list = None
    is_raw_text = True

# ------------------------------
# 8. SAVE MODEL AND ARTIFACTS
# ------------------------------
print("\n" + "=" * 60)
print("STEP 7: Saving model and artifacts")
print("=" * 60)

# Create models directory if not exists
Path('backend/models').mkdir(parents=True, exist_ok=True)

# Save the classifier
joblib.dump(best_model, 'backend/models/priority_model.pkl')
print("✓ Saved model to backend/models/priority_model.pkl")

if is_raw_text:
    # Save the TF-IDF vectorizer
    joblib.dump(vectorizer, 'backend/models/tfidf_vectorizer.pkl')
    print("✓ Saved TF-IDF vectorizer to backend/models/tfidf_vectorizer.pkl")
    # Save a dummy feature list (placeholder)
    joblib.dump(['text'], 'backend/models/engineered_features.pkl')
else:
    # Save the list of engineered feature names
    joblib.dump(feature_list, 'backend/models/engineered_features.pkl')
    print("✓ Saved engineered feature list to backend/models/engineered_features.pkl")
    # Save a dummy vectorizer (placeholder)
    joblib.dump(None, 'backend/models/tfidf_vectorizer.pkl')

print("\n✅ Training complete! Ready for Phase 3 (FastAPI backend).")