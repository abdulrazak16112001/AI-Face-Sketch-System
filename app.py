from flask import Flask, render_template, request, redirect, session, flash, jsonify, url_for
import sqlite3
import os

app = Flask(__name__)
app.secret_key = "forensic123"

def get_db():
    return sqlite3.connect("users.db")

def init_db():
    db = get_db()
    c = db.cursor()

    c.execute("""
    CREATE TABLE IF NOT EXISTS users(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        email TEXT,
        password TEXT
    )
    """)

    db.commit()
    db.close()

init_db()

PARTS = {
    "face": os.listdir("static/assets/face"),
    "eyes": os.listdir("static/assets/eyes"),
    "eyebrow": os.listdir("static/assets/eyebrow"),
    "nose": os.listdir("static/assets/nose"),
    "mouth": os.listdir("static/assets/mouth"),
    "hair": os.listdir("static/assets/hair"),
    "beard": os.listdir("static/assets/beard"),
}

@app.route("/", methods=["GET","POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username")
        password = request.form.get("password")

        db = get_db()
        c = db.cursor()

        c.execute("SELECT * FROM users WHERE username=? AND password=?", (username,password))
        user = c.fetchone()
        db.close()

        if user:
            session["user"] = username
            return redirect("/home")
        else:
            flash("Invalid username or password")

    return render_template("login.html")

@app.route("/register", methods=["GET","POST"])
def register():
    if request.method == "POST":
        username = request.form.get("username")
        email = request.form.get("email")
        password = request.form.get("password")

        db = get_db()
        c = db.cursor()

        try:
            c.execute("INSERT INTO users (username,email,password) VALUES (?,?,?)",(username,email,password))
            db.commit()
            flash("Registration successful")
            return redirect("/")
        except:
            flash("Username exists")

        db.close()

    return render_template("register.html")

@app.route("/home")
def home():
    if "user" not in session:
        return redirect("/")
    return render_template("index.html", parts=PARTS)

@app.route("/logout")
def logout():
    session.clear()
    return redirect("/")

@app.route("/process", methods=["POST"])
def process():

    data = request.get_json()
    text = data.get("description","").lower()

    result = {"face":None,"eyes":None,"nose":None,"mouth":None,"hair":None,"beard":None}

    if "round" in text:
        result["face"]="face_round.png"
    elif "square" in text:
        result["face"]="face_square.png"

    if "wide eye" in text or "big eye" in text:
        result["eyes"]="eye_wide.png"
    elif "almond" in text:
        result["eyes"]="eye_almond.png"

    if "sharp nose" in text:
        result["nose"]="nose_sharp.png"

    if "small mouth" in text:
        result["mouth"]="mouth_small.png"

    if "spiky hair" in text:
        result["hair"]="hair_spiky.png"

    return jsonify(result)

if __name__=="__main__":
    app.run(debug=True)