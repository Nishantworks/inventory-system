FROM python:3.10-slim

WORKDIR /app

# Pehle requirements copy karke install karte hain taaki cache use ho sake
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Poora code copy karte hain
COPY . .

# Flask ko batana padega ki hamari main file main.py hai
ENV FLASK_APP=main.py
ENV FLASK_ENV=production

EXPOSE 8000

# Flask server ko run karne ki command
CMD ["python", "-m", "flask", "run", "--host=0.0.0.0", "--port=8000"]