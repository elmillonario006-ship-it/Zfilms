document.addEventListener("DOMContentLoaded", () => {

  const API_KEY = "0b15aa0cfb6462a91253199e96d1016f";

  const contenedor = document.getElementById("contenedor");
  const modal = document.getElementById("modal");
  const trailer = document.getElementById("trailer");
  const cerrar = document.getElementById("cerrar");
  const search = document.getElementById("search");

  let favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];

  // 🎬 TRAILER
  async function playTrailer(id) {

    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/movie/${id}/videos?api_key=${API_KEY}&language=es-ES`
      );

      const data = await res.json();

      const vid = data.results.find(v => v.type === "Trailer");

      if (vid) {
        modal.style.display = "flex";
        trailer.src = "https://www.youtube.com/embed/" + vid.key;
      }

    } catch (e) {
      console.log("ERROR TRAILER:", e);
    }
  }

  cerrar.onclick = () => {
    modal.style.display = "none";
    trailer.src = "";
  };

  // ⭐ FAVORITOS
  function toggleFavorito(p) {

    const index = favoritos.findIndex(f => f.id === p.id);

    if (index === -1) {
      favoritos.push(p);
    } else {
      favoritos.splice(index, 1);
    }

    localStorage.setItem("favoritos", JSON.stringify(favoritos));
    renderFavoritos();
  }

  function renderFavoritos() {

    let old = document.getElementById("favoritos");
    if (old) old.remove();

    if (favoritos.length === 0) return;

    const section = document.createElement("div");
    section.id = "favoritos";
    section.className = "seccion";

    section.innerHTML = `
      <h2 class="titulo-seccion">⭐ Favoritos</h2>
      <div class="fila"></div>
    `;

    const row = section.querySelector(".fila");

    favoritos.forEach(p => {

      const card = document.createElement("div");
      card.className = "card";

      card.innerHTML = `
        <img src="${p.img}">
        <button class="fav-btn">⭐</button>
      `;

      card.onclick = () => playTrailer(p.id);

      card.querySelector(".fav-btn").onclick = (e) => {
        e.stopPropagation();
        toggleFavorito(p);
      };

      row.appendChild(card);
    });

    contenedor.prepend(section);
  }

  // 📦 SECCIÓN GENERAL
  async function loadSection(title, url) {

    const section = document.createElement("div");
    section.className = "seccion";

    section.innerHTML = `
      <h2 class="titulo-seccion">${title}</h2>
      <div class="fila"></div>
    `;

    const row = section.querySelector(".fila");

    const res = await fetch(url);
    const data = await res.json();

    const movies = (data.results || [])
      .filter(p => p.poster_path)
      .map(p => ({
        id: p.id,
        title: p.title,
        img: "https://image.tmdb.org/t/p/w500" + p.poster_path
      }));

    movies.forEach(p => {

      const card = document.createElement("div");
      card.className = "card";

      card.innerHTML = `
        <img src="${p.img}">
        <button class="fav-btn">⭐</button>
      `;

      card.onclick = () => playTrailer(p.id);

      card.querySelector(".fav-btn").onclick = (e) => {
        e.stopPropagation();
        toggleFavorito(p);
      };

      row.appendChild(card);
    });

    contenedor.appendChild(section);
  }

  // 🟥 MARVEL
  async function loadMarvel() {

    const section = document.createElement("div");
    section.className = "seccion";

    section.innerHTML = `
      <h2 class="titulo-seccion">🟥 Marvel</h2>
      <div class="fila"></div>
    `;

    const row = section.querySelector(".fila");

    const res = await fetch(
      `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}&with_companies=420&language=es-ES`
    );

    const data = await res.json();

    const movies = (data.results || []).map(p => ({
      id: p.id,
      title: p.title,
      img: "https://image.tmdb.org/t/p/w500" + p.poster_path
    }));

    movies.forEach(p => {

      const card = document.createElement("div");
      card.className = "card";

      card.innerHTML = `
        <img src="${p.img}">
        <button class="fav-btn">⭐</button>
      `;

      card.onclick = () => playTrailer(p.id);

      row.appendChild(card);
    });

    contenedor.appendChild(section);
  }

  // 🟦 DC
  async function loadDC() {

    const section = document.createElement("div");
    section.className = "seccion";

    section.innerHTML = `
      <h2 class="titulo-seccion">🟦 DC</h2>
      <div class="fila"></div>
    `;

    const row = section.querySelector(".fila");

    const res = await fetch(
      `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}&with_companies=9993&language=es-ES`
    );

    const data = await res.json();

    const movies = (data.results || []).map(p => ({
      id: p.id,
      title: p.title,
      img: "https://image.tmdb.org/t/p/w500" + p.poster_path
    }));

    movies.forEach(p => {

      const card = document.createElement("div");
      card.className = "card";

      card.innerHTML = `
        <img src="${p.img}">
        <button class="fav-btn">⭐</button>
      `;

      card.onclick = () => playTrailer(p.id);

      row.appendChild(card);
    });

    contenedor.appendChild(section);
  }

  // 🚀 INIT
  async function init() {

    contenedor.innerHTML = "";

    await loadSection(
      "🔥 Populares",
      `https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}&language=es-ES`
    );

    await loadSection(
      "⭐ Top",
      `https://api.themoviedb.org/3/movie/top_rated?api_key=${API_KEY}&language=es-ES`
    );

    await loadMarvel();
    await loadDC();

    renderFavoritos();
  }

  // 🔍 SEARCH REAL (ARREGLADO)
  search.addEventListener("input", async e => {

    const v = e.target.value.trim();

    contenedor.innerHTML = "";

    if (v === "") {
      init();
      return;
    }

    const res = await fetch(
      `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&language=es-ES&query=${encodeURIComponent(v)}`
    );

    const data = await res.json();

    const results = (data.results || [])
      .filter(p => p.poster_path)
      .map(p => ({
        id: p.id,
        title: p.title,
        img: "https://image.tmdb.org/t/p/w500" + p.poster_path
      }));

    const section = document.createElement("div");
    section.className = "seccion";

    section.innerHTML = `
      <h2 class="titulo-seccion">🔍 Resultados</h2>
      <div class="fila"></div>
    `;

    const row = section.querySelector(".fila");

    results.forEach(p => {

      const card = document.createElement("div");
      card.className = "card";

      card.innerHTML = `
        <img src="${p.img}">
        <button class="fav-btn">⭐</button>
      `;

      card.onclick = () => playTrailer(p.id);

      row.appendChild(card);
    });

    contenedor.appendChild(section);
  });

  // ▶ START
  init();

});