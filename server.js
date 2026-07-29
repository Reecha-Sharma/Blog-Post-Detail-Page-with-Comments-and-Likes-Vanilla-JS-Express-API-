const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'posts.json');


app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));


const readPostsFromFile = () => {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
      fs.writeFileSync(DATA_FILE, '[]', 'utf8');
      return [];
    }
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data || '[]');
  } catch (error) {
    console.error('Error reading posts file:', error);
    return [];
  }
};


const writePostsToFile = (posts) => {
  try {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(posts, null, 2), 'utf8');
  } catch (error) {
    console.error('Error writing to posts file:', error);
  }
};

app.get('/api/posts/:id', (req, res) => {
  const { id } = req.params;
  const posts = readPostsFromFile();
  const post = posts.find((p) => p.id === id);

  if (!post) {
    return res.status(404).json({ success: false, message: 'Blog post not found.' });
  }

  res.status(200).json({ success: true, post });
});

app.post('/api/posts/:id/like', (req, res) => {
  const { id } = req.params;
  const posts = readPostsFromFile();
  const postIndex = posts.findIndex((p) => p.id === id);

  if (postIndex === -1) {
    return res.status(404).json({ success: false, message: 'Blog post not found.' });
  }

  posts[postIndex].likes += 1;
  writePostsToFile(posts);

  res.status(200).json({
    success: true,
    likes: posts[postIndex].likes,
    message: 'Post liked successfully.'
  });
});


app.post('/api/posts/:id/comments', (req, res) => {
  const { id } = req.params;
  const { author, text } = req.body;

  if (!author || !text) {
    return res.status(400).json({ success: false, message: 'Author name and comment text are required.' });
  }

  const posts = readPostsFromFile();
  const postIndex = posts.findIndex((p) => p.id === id);

  if (postIndex === -1) {
    return res.status(404).json({ success: false, message: 'Blog post not found.' });
  }

  const newComment = {
    id: 'c_' + Date.now(),
    author: author.trim(),
    text: text.trim(),
    createdAt: new Date().toISOString()
  };

  posts[postIndex].comments.push(newComment);
  writePostsToFile(posts);

  res.status(201).json({
    success: true,
    comment: newComment,
    message: 'Comment posted successfully.'
  });
});


app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Blog detail server running on http://localhost:${PORT}`);
});