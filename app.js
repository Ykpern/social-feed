"use strict";

function add(posts, name, body, id) {
  if (!name.trim() || !body.trim()) throw new Error("Required fields");
  return [{ id, name: name.trim(), body: body.trim(), liked: false }, ...posts];
}

function like(posts, id) {
  return posts.map(post => post.id === id ? { ...post, liked: !post.liked } : post);
}

function initialize() {
  const $ = id => document.getElementById(id);
  const key = "feed-demo";
  let posts;
  try { posts = JSON.parse(localStorage.getItem(key) || "[]"); }
  catch { posts = []; }
  if (!Array.isArray(posts)) posts = [];

  function render() {
    localStorage.setItem(key, JSON.stringify(posts));
    $("items").replaceChildren();
    for (const post of posts) {
      const row = document.createElement("li");
      const name = document.createElement("strong");
      name.textContent = post.name;
      const body = document.createElement("p");
      body.textContent = post.body;
      const button = document.createElement("button");
      button.textContent = post.liked ? "Unlike" : "Like";
      button.setAttribute("aria-pressed", String(post.liked));
      button.addEventListener("click", () => {
        posts = like(posts, post.id);
        render();
      });
      row.append(name, body, button);
      $("items").append(row);
    }
    if (!posts.length) $("items").textContent = "No local posts yet.";
  }

  $("post").addEventListener("submit", event => {
    event.preventDefault();
    try {
      posts = add(posts, $("name").value, $("body").value, String(Date.now()) + Math.random());
      event.target.reset();
      render();
    } catch (error) { alert(error.message); }
  });
  render();
}

if (typeof module !== "undefined") module.exports = { add, like };
if (typeof document !== "undefined") initialize();
