# PhishGuard AI — AI-Powered Phishing Email Detection

A beginner-friendly academic prototype that classifies pasted email text as **Potential Phishing** or **Likely Legitimate** using TF-IDF and Logistic Regression, presented with Streamlit.

## Features
- Email subject/body text input
- Binary ML classification
- Model confidence estimate
- Simple suspicious-pattern indicators
- Safety recommendations

## Project structure
```text
phishing_email_project/
├── app.py
├── requirements.txt
├── README.md
└── .gitignore
```

## Run locally (Windows PowerShell)
1. Install Python 3.10–3.12.
2. Open PowerShell in this folder.
3. Create and activate a virtual environment:
   ```powershell
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```
4. Install packages:
   ```powershell
   pip install -r requirements.txt
   ```
5. Start the application:
   ```powershell
   streamlit run app.py
   ```
6. Open the local URL shown in the terminal (usually http://localhost:8501).

## Upload to GitHub
1. Sign in at https://github.com and create a new repository, e.g. `phishguard-ai`.
2. Keep it public if you want the easiest Community Cloud setup.
3. Upload `app.py`, `requirements.txt`, `README.md`, and `.gitignore` (or use Git):
   ```bash
   git init
   git add .
   git commit -m "Add PhishGuard AI project"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/phishguard-ai.git
   git push -u origin main
   ```
   Replace `YOUR-USERNAME` with your GitHub username.

## Deploy from GitHub using Streamlit Community Cloud
1. Visit https://share.streamlit.io and sign in with GitHub.
2. Click **Create app** → **Yup, I have an app**.
3. Select your repository, branch `main`, and entrypoint `app.py`.
4. Click **Deploy** and wait for the build to finish.
5. Streamlit gives you a shareable `*.streamlit.app` URL.
6. Later, push code changes to GitHub; Community Cloud can update the deployed app from the repository.

Official guide: https://docs.streamlit.io/deploy/streamlit-community-cloud/deploy-your-app/deploy

## How it works
1. The sample labelled email messages are loaded.
2. TF-IDF converts text into numerical word/phrase features.
3. Logistic Regression learns patterns associated with the two labels.
4. The entered email is transformed and classified.
5. The interface displays the predicted class, confidence estimate, and simple warning indicators.

## Important limitations
- The included training set is small and illustrative. Results are not suitable for real-world security decisions.
- A high confidence score does not prove that an email is safe or malicious.
- The regular-expression indicators are explainable hints, not proof of phishing.
- For a stronger research version, train and evaluate on a larger, licensed, representative, deduplicated dataset; use a stratified train/test split and report precision, recall, F1-score, and confusion matrix.
- Do not upload confidential emails or personal information to a public demo.

## Suggested future enhancements
- Add sender-domain and URL reputation checks through trusted APIs.
- Train on a larger verified dataset.
- Add model evaluation and explainability.
- Add multilingual email support and attachment metadata analysis.
