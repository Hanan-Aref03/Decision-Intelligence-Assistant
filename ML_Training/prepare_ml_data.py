import pandas as pd

print("Loading full dataset...")
df = pd.read_csv('data/inbound_labeled.csv')
print(f"Original: {len(df)} rows")

# 1. Remove rows with missing text or priority
df = df.dropna(subset=['text', 'priority'])

# 2. Remove very short, uninformative tweets
def keep_tweet(text):
    text = str(text).strip()
    words = text.split()
    if len(words) < 4:
        # Keep only if it contains urgency keywords
        urgent_words = ['refund', 'cancel', 'broken', 'down', 'help', 'error', 'fail', 'urgent', 'asap']
        return any(kw in text.lower() for kw in urgent_words)
    return True

df['keep'] = df['text'].apply(keep_tweet)
filtered_df = df[df['keep'] == True].drop(columns=['keep'])
print(f"After cleaning: {len(filtered_df)} rows")

# 3. Stratified sample of 100k (adjust as needed)
sample_size = 100000
sample_df = filtered_df.groupby('priority', group_keys=False).apply(
    lambda x: x.sample(n=min(len(x), int(sample_size * len(x)/len(filtered_df))), random_state=42)
)
# If one class is too small, use all of it
if len(sample_df) < sample_size:
    sample_df = filtered_df.sample(n=min(sample_size, len(filtered_df)), random_state=42)

print(f"Final sample: {len(sample_df)} rows (urgent ratio: {sample_df['priority'].mean():.2%})")
sample_df.to_csv('data/inbound_labeled_clean_sample.csv', index=False)
print("Saved to data/inbound_labeled_clean_sample.csv")