
const express = require('express');
const axios = require('axios');

let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;

const public_users = express.Router();

// Register a new user
public_users.post("/register", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password required"
        });
    }

    if (isValid(username)) {
        return res.status(409).json({
            message: "User already exists"
        });
    }

    users.push({ username, password });

    return res.status(200).json({
        message: "User successfully registered"
    });
});

// Get all books using Axios
public_users.get('/', async (req, res) => {
    try {
        const response = await axios.get(
            'https://openlibrary.org/search.json?q=classics'
        );

        const result = response.data.docs;

        if (!result || result.length === 0) {
            return res.status(404).json({
                message: "No books found"
            });
        }

        return res.json(result);

    } catch (error) {
        return res.status(500).json({
            message: "Error retrieving books"
        });
    }
});

// Get book details based on ISBN using Axios
public_users.get('/isbn/:isbn', async (req, res) => {
    try {
        const isbn = req.params.isbn;

        const response = await axios.get(
            `https://openlibrary.org/isbn/${isbn}.json`
        );

        return res.json(response.data);

    } catch (error) {
        return res.status(404).json({
            message: "Book not found"
        });
    }
});

// Get books based on author using Axios
public_users.get('/author/:author', async (req, res) => {
    try {
        const author = req.params.author;

        const response = await axios.get(
            'https://openlibrary.org/search.json',
            {
                params: {
                    author: author
                }
            }
        );

        const result = response.data.docs;

        if (!result || result.length === 0) {
            return res.status(404).json({
                message: "No books found for this author"
            });
        }

        return res.json(result);

    } catch (error) {
        return res.status(500).json({
            message: "Error retrieving books by author"
        });
    }
});

// Get books based on title using Axios
public_users.get('/title/:title', async (req, res) => {
    try {
        const title = req.params.title;

        const response = await axios.get(
            'https://openlibrary.org/search.json',
            {
                params: {
                    title: title
                }
            }
        );

        const result = response.data.docs;

        if (!result || result.length === 0) {
            return res.status(404).json({
                message: "No books found with this title"
            });
        }

        return res.json(result);

    } catch (error) {
        return res.status(500).json({
            message: "Error retrieving books by title"
        });
    }
});

// Get book reviews
public_users.get('/review/:isbn', (req, res) => {
    const isbn = req.params.isbn;

    if (!books[isbn]) {
        return res.status(404).json({
            message: "Book not found"
        });
    }

    return res.json(books[isbn].reviews);
});

module.exports = public_users;
