
from flask import Flask, render_template, request, redirect, url_for, session, flash
from werkzeug.security import generate_password_hash, check_password_hash
from config import users_collection
import re
import os

app = Flask(__name__)
app.secret_key = os.getenv("SECRET_KEY", "nexora_secret_key")


@app.route("/")
def home():
    if "user_id" in session:
        return redirect(url_for("dashboard"))
    return redirect(url_for("login"))


@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        confirm_password = request.form.get("confirm_password", "")

        if not username or not email or not password or not confirm_password:
            flash("Please fill in all fields.", "error")

        elif len(password) < 8 or not re.search(r"\d", password):
            flash("Password must contain at least 8 characters and one number.", "error")

        elif password != confirm_password:
            flash("Passwords do not match.", "error")

        elif users_collection.find_one({
            "$or": [{"username": username}, {"email": email}]
        }):
            flash("Username or email already exists.", "error")

        else:
            hashed_password = generate_password_hash(password)

            users_collection.insert_one({
                "username": username,
                "email": email,
                "password": hashed_password
            })

            flash("Registration successful! Please log in.", "success")
            return redirect(url_for("login"))

    return render_template("register.html")


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        identifier = request.form.get("identifier", "").strip()
        password = request.form.get("password", "")

        user = users_collection.find_one({
            "$or": [
                {"username": identifier},
                {"email": identifier.lower()}
            ]
        })

        if user and check_password_hash(user["password"], password):
            session["user_id"] = str(user["_id"])
            session["username"] = user["username"]
            session["email"] = user["email"]

            return redirect(url_for("dashboard"))

        flash("Invalid username/email or password.", "error")

    return render_template("login.html")


@app.route("/dashboard")
def dashboard():
    if "user_id" not in session:
        flash("Please log in to access your dashboard.", "error")
        return redirect(url_for("login"))

    return render_template("dashboard.html")


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    flash("You have logged out successfully.", "success")
    return redirect(url_for("login"))


if __name__ == "__main__":
    app.run(debug=True)
