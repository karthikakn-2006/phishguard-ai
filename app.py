import re
import streamlit as st
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

# Small illustrative training set for a working academic prototype.
# Replace/expand with a verified, labelled dataset before real-world use.
TRAINING_DATA = [
    ("Your account is locked. Verify your password immediately at http://secure-login-example.com", 1),
    ("Congratulations! You won a prize. Click here to claim your reward now.", 1),
    ("Urgent: Your bank account will be suspended unless you confirm your details.", 1),
    ("Update your payment information using this link to avoid service interruption.", 1),
    ("You have an unpaid invoice. Open the attachment and enable macros to view it.", 1),
    ("We detected unusual activity. Sign in now to restore access.", 1),
    ("Your mailbox is full. Click the link and enter your credentials.", 1),
    ("You are eligible for a refund. Submit your card number and password.", 1),
    ("Final warning: confirm your identity within 24 hours or your account is closed.", 1),
    ("Please review the attached document and enable content to continue.", 1),
    ("Your package is on hold. Pay a small delivery fee through this link.", 1),
    ("IT support needs your password to fix your account. Reply immediately.", 1),
    ("A secure document has been shared. Log in to view it using this link.", 1),
    ("Your subscription payment failed. Update billing details here.", 1),
    ("Claim your free gift card today. Limited time offer click now.", 1),
    ("We need you to verify your payroll details by replying with your bank account.", 1),
    ("Your tax refund is ready. Enter personal information to receive it.", 1),
    ("You have won the lottery. Send your details to release the funds.", 1),
    ("Reset your password using this unfamiliar link immediately.", 1),
    ("The CEO requests an urgent wire transfer. Keep this confidential.", 1),
    ("Please find the agenda for tomorrow's project meeting. Let me know if you can attend.", 0),
    ("Hi team, the weekly status report is attached. Please review before Friday.", 0),
    ("Your appointment is confirmed for 10 AM on Tuesday. Thank you.", 0),
    ("The library will be closed this Sunday for maintenance.", 0),
    ("Thanks for your order. Your receipt is available in your account dashboard.", 0),
    ("Here are the lecture notes from today's class. See you next week.", 0),
    ("Can we reschedule our meeting to Thursday afternoon?", 0),
    ("The project deadline has been moved to the end of the month.", 0),
    ("Please find the minutes from yesterday's discussion.", 0),
    ("Your monthly statement is ready. Sign in through the official mobile app as usual.", 0),
    ("Reminder: the department seminar starts at 2 PM in the main auditorium.", 0),
    ("Thank you for submitting your application. We will contact you with an update.", 0),
    ("The software update is available in the official company application.", 0),
    ("Please review the draft and share your feedback when convenient.", 0),
    ("Your support ticket has been received. Our team will respond shortly.", 0),
    ("The campus placement orientation is scheduled for Monday.", 0),
    ("Attached is the approved purchase order for your records.", 0),
    ("Happy birthday! Hope you have a wonderful day.", 0),
    ("The team lunch is planned for Friday. Please confirm your attendance.", 0),
    ("Your course registration was successful. Thank you.", 0),
]

@st.cache_resource
def build_model():
    texts = [item[0] for item in TRAINING_DATA]
    labels = [item[1] for item in TRAINING_DATA]
    model = Pipeline([
        ("tfidf", TfidfVectorizer(ngram_range=(1, 2), lowercase=True, stop_words="english")),
        ("classifier", LogisticRegression(max_iter=1000, class_weight="balanced", random_state=42))
    ])
    model.fit(texts, labels)
    return model

def suspicious_signals(text):
    checks = {
        "Urgency or pressure": r"\b(urgent|immediately|24 hours|final warning|right now|suspended)\b",
        "Credential request": r"\b(password|verify your identity|confirm your details|login credentials)\b",
        "Financial / payment request": r"\b(bank account|card number|wire transfer|payment|refund|invoice)\b",
        "Link or URL": r"(https?://|www\.)",
        "Attachment / macro instruction": r"\b(attachment|enable macros|enable content)\b",
        "Prize / reward language": r"\b(won|winner|prize|gift card|claim your reward)\b",
    }
    return [label for label, pattern in checks.items() if re.search(pattern, text, re.I)]

st.set_page_config(page_title="PhishGuard AI", page_icon="🛡️", layout="centered")
st.title("🛡️ PhishGuard AI")
st.subheader("AI-Powered Phishing Email Detection")
st.write("Paste an email message below to receive an educational risk assessment.")

with st.sidebar:
    st.header("About this prototype")
    st.write("Uses TF-IDF text features and Logistic Regression.")
    st.caption("The included training examples are illustrative, not a production-grade dataset.")
    st.warning("Never enter real passwords, private customer data, or confidential email content.")

email_text = st.text_area(
    "Email subject and body",
    height=220,
    placeholder="Paste the email text here..."
)

if st.button("Analyze email", type="primary", use_container_width=True):
    if len(email_text.strip()) < 15:
        st.info("Please enter a little more email content to analyze.")
    else:
        model = build_model()
        prediction = int(model.predict([email_text])[0])
        probabilities = model.predict_proba([email_text])[0]
        confidence = float(probabilities[prediction]) * 100
        signals = suspicious_signals(email_text)

        st.divider()
        if prediction == 1:
            st.error("⚠️ Prediction: Potential Phishing Email")
        else:
            st.success("✅ Prediction: Likely Legitimate Email")
        st.metric("Model confidence", f"{confidence:.1f}%")
        st.caption("Confidence is the model's probability estimate, not a guarantee of correctness.")

        st.markdown("**Detected warning signals**")
        if signals:
            for signal in signals:
                st.write(f"- {signal}")
        else:
            st.write("No simple warning patterns were detected.")

        st.markdown("**Safety advice**")
        st.write("- Do not click unexpected links or open suspicious attachments.")
        st.write("- Verify requests using a known official website or phone number.")
        st.write("- Do not share passwords, OTPs, or banking details by email.")

st.divider()
st.caption("Academic demonstration only. This tool can make mistakes and must not be used as the sole security control.")
