from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

analyzer = SentimentIntensityAnalyzer()
urgent_keywords = ['refund', 'cancel', 'broken', 'down', 'help', 'blocked', 'stolen', 'not working', 'error', 'failed']

def extract_features(text: str) -> dict:
    text_len = len(text)
    word_count = len(text.split())
    exclamation_count = text.count('!')
    caps_ratio = sum(1 for c in text if c.isupper()) / max(1, len(text))
    sentiment = analyzer.polarity_scores(text)['compound']
    has_question = 1 if '?' in text else 0
    keyword_count = sum(1 for kw in urgent_keywords if kw in text.lower())
    return {
        "text_length": text_len,
        "word_count": word_count,
        "exclamation_count": exclamation_count,
        "caps_ratio": caps_ratio,
        "sentiment": sentiment,
        "has_question": has_question,
        "urgency_keyword_count": keyword_count
    }