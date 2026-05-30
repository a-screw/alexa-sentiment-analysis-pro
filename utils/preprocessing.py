import re
import nltk
from nltk.corpus import stopwords
from nltk.stem.porter import PorterStemmer

# Ensure nltk packages are downloaded safely
try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords', quiet=True)

class TextPreprocessor:
    """
    A professional-grade text preprocessing utility for NLP models.
    Handles text cleaning, lowercasing, stopword removal, and Porter stemming.
    """
    def __init__(self):
        self.stemmer = PorterStemmer()
        # English stopwords list
        try:
            self.stop_words = set(stopwords.words('english'))
        except Exception:
            # Fallback list of common English stopwords in case nltk corpus fails
            self.stop_words = {
                "i", "me", "my", "myself", "we", "our", "ours", "ourselves", "you", "your", "yours", 
                "yourself", "yourselves", "he", "him", "his", "himself", "she", "her", "hers", 
                "herself", "it", "its", "itself", "they", "them", "their", "theirs", "themselves", 
                "what", "which", "who", "whom", "this", "that", "these", "those", "am", "is", "are", 
                "was", "were", "be", "been", "being", "have", "has", "had", "having", "do", "does", 
                "did", "doing", "a", "an", "the", "and", "but", "if", "or", "because", "as", "until", 
                "while", "of", "at", "by", "for", "with", "about", "against", "between", "into", 
                "through", "during", "before", "after", "above", "below", "to", "from", "up", "down", 
                "in", "out", "on", "off", "over", "under", "again", "further", "then", "once", "here", 
                "there", "when", "where", "why", "how", "all", "any", "both", "each", "few", "more", 
                "most", "other", "some", "such", "no", "nor", "not", "only", "own", "same", "so", 
                "than", "too", "very", "s", "t", "can", "will", "just", "don", "should", "now"
            }
        
        # Remove 'not' and negative contractions from stop_words to keep sentiment contexts intact
        negatives = {"no", "nor", "not", "don", "t", "couldn", "didn", "doesn", "hadn", "hasn", "haven", "isn", "mightn", "mustn", "needn", "shouldn", "wasn", "weren", "won", "wouldn"}
        self.stop_words = self.stop_words - negatives

    def clean_text(self, text: str) -> str:
        """
        Cleans review text by lowercasing, removing HTML tags, punctuation, numbers, 
        filtering out stopwords, and performing Porter Stemming.
        """
        if not isinstance(text, str):
            return ""
        
        # Remove HTML tags if present
        text = re.sub(r'<[^>]+>', ' ', text)
        
        # Convert text to lowercase
        text = text.lower()
        
        # Remove non-alphabetical characters (punctuation/numbers replaced by spaces)
        text = re.sub(r'[^a-zA-Z\s]', ' ', text)
        
        # Split into words
        words = text.split()
        
        # Perform stopword removal and stemming
        cleaned_words = [
            self.stemmer.stem(word) 
            for word in words 
            if word not in self.stop_words
        ]
        
        # Rejoin into sanitized text string
        return " ".join(cleaned_words)
