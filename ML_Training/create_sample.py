import pandas as pd

# Load original labeled data
df = pd.read_csv('data/inbound_labeled.csv')
print(f"Original size: {len(df):,}")

# --- Same cleaning logic as in training script ---
def is_meaningful(text):
    text = str(text).strip()
    words = text.split()
    if len(words) < 4:
        urgent_indicators = ['refund', 'cancel', 'broken', 'down', 'help',
                             'error', 'fail', 'urgent', 'asap', 'blocked', 'stolen']
        return any(kw in text.lower() for kw in urgent_indicators)
    return True

df['keep'] = df['text'].apply(is_meaningful)
df_clean = df[df['keep'] == True].drop(columns=['keep'])
print(f"After cleaning: {len(df_clean):,}")

# --- Same stratified sampling (100k rows) ---
SAMPLE_SIZE = 100_000
class_counts = df_clean['priority'].value_counts()
sample_per_class = {
    cls: int(SAMPLE_SIZE * count / len(df_clean))
    for cls, count in class_counts.items()
}
sample_per_class = {cls: max(1, n) for cls, n in sample_per_class.items()}

sampled_dfs = []
for cls, n in sample_per_class.items():
    cls_df = df_clean[df_clean['priority'] == cls]
    sampled = cls_df.sample(n=min(n, len(cls_df)), random_state=42)
    sampled_dfs.append(sampled)

df_sample = pd.concat(sampled_dfs).sample(frac=1, random_state=42)
print(f"Sample size: {len(df_sample):,}")
print(f"Urgent ratio: {df_sample['priority'].mean():.2%}")

# Save it
df_sample.to_csv('data/inbound_labeled_clean_sample.csv', index=False)
print("✅ Saved to data/inbound_labeled_clean_sample.csv")