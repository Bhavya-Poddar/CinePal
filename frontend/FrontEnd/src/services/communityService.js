import axios from "axios";

const API = "http://localhost:5000/api/posts";

function getToken() {
  return localStorage.getItem("token");
}

export async function getPosts() {
  const { data } = await axios.get(API, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  return data;
}

export async function createPost(post) {
  const { data } = await axios.post(API, post, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  return data;
}

export async function likePost(postId) {
  const { data } = await axios.put(
    `${API}/like/${postId}`,
    {},
    {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    }
  );

  return data;
}

export async function addComment(postId, text) {
  const { data } = await axios.post(
    `${API}/comment/${postId}`,
    { text },
    {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    }
  );

  return data;
}