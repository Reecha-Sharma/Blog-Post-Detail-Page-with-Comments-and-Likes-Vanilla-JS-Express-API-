const POST_ID = '1';


const postLoading = document.getElementById('post-loading');
const postContentWrapper = document.getElementById('post-content-wrapper');
const postTitle = document.getElementById('post-title');
const postAuthor = document.getElementById('post-author');
const postDate = document.getElementById('post-date');
const postBody = document.getElementById('post-body');

const likeBtn = document.getElementById('like-btn');
const likeCount = document.getElementById('like-count');

const commentForm = document.getElementById('comment-form');
const commentAuthorInput = document.getElementById('comment-author');
const commentTextInput = document.getElementById('comment-text');
const commentsList = document.getElementById('comments-list');
const commentsCount = document.getElementById('comments-count');


document.addEventListener('DOMContentLoaded', fetchPostDetails);


async function fetchPostDetails() {
  try {
    const response = await fetch(`/api/posts/${POST_ID}`);
    if (!response.ok) {
      throw new Error('Failed to load blog post');
    }

    const data = await response.json();
    if (data.success) {
      renderPost(data.post);
    }
  } catch (error) {
    postLoading.textContent = `Error: ${error.message}`;
  }
}


function renderPost(post) {
  postTitle.textContent = post.title;
  postAuthor.textContent = post.author;
  postDate.textContent = new Date(post.publishedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
  postBody.textContent = post.content;
  likeCount.textContent = post.likes;

  renderComments(post.comments || []);

  postLoading.classList.add('hidden');
  postContentWrapper.classList.remove('hidden');
}

likeBtn.addEventListener('click', async () => {
  try {

    likeBtn.disabled = true;

    const response = await fetch(`/api/posts/${POST_ID}/like`, {
      method: 'POST'
    });

    const data = await response.json();

    if (response.ok && data.success) {
      likeCount.textContent = data.likes;
    } else {
      alert(data.message || 'Failed to update like count.');
    }
  } catch (error) {
    alert('Network error while liking post.');
  } finally {
    likeBtn.disabled = false;
  }
});


commentForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const newCommentData = {
    author: commentAuthorInput.value.trim(),
    text: commentTextInput.value.trim()
  };

  try {
    const response = await fetch(`/api/posts/${POST_ID}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newCommentData)
    });

    const data = await response.json();

    if (response.ok && data.success) {

      appendSingleComment(data.comment);
      

      const currentCount = parseInt(commentsCount.textContent, 10) || 0;
      commentsCount.textContent = currentCount + 1;


      commentForm.reset();
    } else {
      alert(data.message || 'Failed to post comment.');
    }
  } catch (error) {
    alert('Network error while submitting comment.');
  }
});


function renderComments(comments) {
  commentsCount.textContent = comments.length;

  if (comments.length === 0) {
    commentsList.innerHTML = `<p class="empty-comments">No comments yet. Be the first to share your thoughts!</p>`;
    return;
  }

  commentsList.innerHTML = comments.map(comment => createCommentHTML(comment)).join('');
}


function appendSingleComment(comment) {
  const emptyState = commentsList.querySelector('.empty-comments');
  if (emptyState) {
    commentsList.innerHTML = '';
  }

  const commentElement = document.createElement('div');
  commentElement.className = 'comment-card';
  commentElement.innerHTML = createCommentHTML(comment);
  commentsList.prepend(commentElement);
}


function createCommentHTML(comment) {
  const formattedDate = new Date(comment.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });

  return `
    <div class="comment-card">
      <div class="comment-author">
        ${escapeHTML(comment.author)}
        <span class="comment-date">${formattedDate}</span>
      </div>
      <p class="comment-text">${escapeHTML(comment.text)}</p>
    </div>
  `;
}


function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}