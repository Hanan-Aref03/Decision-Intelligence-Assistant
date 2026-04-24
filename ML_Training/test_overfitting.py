import joblib
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report

# Load model and feature list
model = joblib.load('backend/models/priority_model.pkl')
feature_cols = joblib.load('backend/models/engineered_features.pkl')
print(f"Loaded model: {type(model).__name__}")
print(f"Expected features: {feature_cols}")

# Load the sampled dataset (must match the one used in training)
df = pd.read_csv('data/inbound_labeled_clean_sample.csv')
print(f"Dataset shape: {df.shape}")

# Prepare features and target
X = df[feature_cols]
y = df['priority']

# Re-create the same train/test split (must match random_state=42, stratify=y)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# Predict
y_train_pred = model.predict(X_train)
y_test_pred = model.predict(X_test)

train_acc = accuracy_score(y_train, y_train_pred)
test_acc = accuracy_score(y_test, y_test_pred)

print(f"\n🔹 Train accuracy: {train_acc:.4f}")
print(f"🔹 Test accuracy : {test_acc:.4f}")
print(f"🔹 Gap (train - test): {train_acc - test_acc:.4f}")

if train_acc - test_acc > 0.02:
    print("⚠️ Possible overfitting – gap > 2%")
else:
    print("✅ No significant overfitting – model generalizes well")

print("\nClassification report on test set:")
print(classification_report(y_test, y_test_pred, target_names=['Normal', 'Urgent']))