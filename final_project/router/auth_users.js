
const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username) => {
    return users.some(user => user.username === username);
};

const authenticatedUser = (username, password) => {
    return users.some(user =>
        user.username === username && user.password === password
    );
};

// Login
regd_users.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (!authenticatedUser(username, password)) {
        return res.status(401).json({ message: "Invalid login" });
    }

    const accessToken = jwt.sign(
        { username },
        "access",
        { expiresIn: "1h" }
    );

    return res.status(200).json({
        message: "User successfully logged in",
        accessToken
    });
});

// Add or update review

// Add or update review
regd_users.put("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const review = req.body.review;

    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ message: "Token missing" });
    }

    const token = authHeader.split(" ")[1];

    jwt.verify(token, "access", (err, decoded) => {
        if (err) {
            return res.status(401).json({ message: "Invalid token" });
        }

        const username = decoded.username;

        if (!books[isbn]) {
            return res.status(404).json({ message: "Book not found" });
        }

        books[isbn].reviews[username] = review;

        return res.status(200).json({
            message: "Review added successfully",
            reviews: books[isbn].reviews
        });
    });
});


module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
module.exports.authenticatedUser = authenticatedUser;
