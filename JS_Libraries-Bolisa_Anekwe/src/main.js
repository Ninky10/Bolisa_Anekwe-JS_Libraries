import Glide from "@glidejs/glide";
import AOS from "aos";
import L from "leaflet";
import Chart from "chart.js/auto";
import confetti from "canvas-confetti";

import "@glidejs/glide/dist/css/glide.core.min.css";
import "aos/dist/aos.css";
import "leaflet/dist/leaflet.css";
import "./style.css";

const adventures = {
  tofino: {
    name: "Tofino",
    province: "British Columbia",
    coords: [49.153, -125.9066],
    zoom: 7,
    vibes: [95, 78, 82, 86, 92],
    types: ["wild", "slow", "surprise"],
    budgets: ["medium", "high"],
    copy: "Pack a rain shell and your main-character stare. The coast is moody in exactly the right way.",
  },
  banff: {
    name: "Banff",
    province: "Alberta",
    coords: [51.1784, -115.5708],
    zoom: 7,
    vibes: [100, 65, 72, 90, 98],
    types: ["wild", "surprise"],
    budgets: ["medium", "high"],
    copy: "Big mountains, bright lakes, tiny humans. Your group chat will demand photographic evidence.",
  },
  montreal: {
    name: "Montréal",
    province: "Québec",
    coords: [45.5019, -73.5674],
    zoom: 9,
    vibes: [72, 100, 55, 96, 88],
    types: ["food", "surprise"],
    budgets: ["low", "medium", "high"],
    copy: "One bagel becomes a tasting tour, which becomes live music, which becomes a very late breakfast.",
  },
  county: {
    name: "Prince Edward County",
    province: "Ontario",
    coords: [44.0001, -77.2505],
    zoom: 9,
    vibes: [80, 91, 100, 68, 77],
    types: ["slow", "food", "surprise"],
    budgets: ["low", "medium", "high"],
    copy: "Beaches, farm stands, and enough small-town charm to lower your screen time by accident.",
  },
};

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

AOS.init({
  duration: 750,
  easing: "ease-out-cubic",
  once: true,
  offset: 60,
  disable: reducedMotion,
});

const glide = new Glide(".adventure-glide", {
  type: "carousel",
  perView: 2.25,
  gap: 24,
  focusAt: 0,
  autoplay: reducedMotion ? false : 5000,
  hoverpause: true,
  animationDuration: reducedMotion ? 0 : 650,
  breakpoints: {
    960: {
      perView: 1.35,
      gap: 18,
    },
    640: {
      perView: 1,
      gap: 14,
    },
  },
});

glide.mount();

const map = L.map("adventure-map", {
  scrollWheelZoom: false,
  zoomControl: true,
}).setView([51.4, -96.5], 3);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 18,
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

const markers = {};

Object.entries(adventures).forEach(([id, adventure]) => {
  const marker = L.circleMarker(adventure.coords, {
    radius: 10,
    fillColor: "#ff5c35",
    color: "#1721a9",
    weight: 4,
    opacity: 1,
    fillOpacity: 1,
  })
    .addTo(map)
    .bindPopup(
      `<strong>${adventure.name}</strong><br>${adventure.province}<br><em>${adventure.copy}</em>`,
      { maxWidth: 250 },
    );

  marker.on("click", () => updateAdventure(id, false));
  markers[id] = marker;
});

const chartContext = document.querySelector("#vibe-chart");
const chartTitle = document.querySelector("#chart-title");

const vibeChart = new Chart(chartContext, {
  type: "radar",
  data: {
    labels: ["Scenery", "Snacks", "Serenity", "Spontaneity", "Bragging rights"],
    datasets: [
      {
        label: "Vibe score",
        data: adventures.tofino.vibes,
        fill: true,
        backgroundColor: "rgba(255, 92, 53, 0.22)",
        borderColor: "#ff5c35",
        borderWidth: 3,
        pointBackgroundColor: "#f7f45b",
        pointBorderColor: "#1721a9",
        pointBorderWidth: 2,
        pointRadius: 5,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        beginAtZero: true,
        max: 100,
        ticks: {
          display: false,
          stepSize: 20,
        },
        pointLabels: {
          color: "#171717",
          font: {
            family: "Arial, sans-serif",
            size: 12,
            weight: "700",
          },
        },
        grid: {
          color: "rgba(23, 33, 169, 0.18)",
        },
        angleLines: {
          color: "rgba(23, 33, 169, 0.18)",
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "#171717",
        titleFont: { weight: "700" },
        displayColors: false,
        callbacks: {
          label: (context) => `${context.raw}/100 extremely scientific points`,
        },
      },
    },
  },
});

function updateAdventure(id, moveMap = true) {
  const adventure = adventures[id];
  if (!adventure) return;

  chartTitle.textContent = adventure.name;
  vibeChart.data.datasets[0].data = adventure.vibes;
  vibeChart.update();

  if (moveMap) {
    map.flyTo(adventure.coords, adventure.zoom, {
      animate: !reducedMotion,
      duration: reducedMotion ? 0 : 1.25,
    });
    markers[id].openPopup();
  }
}

document.querySelectorAll("[data-adventure-id]").forEach((button) => {
  button.addEventListener("click", () => {
    const id = button.dataset.adventureId;
    updateAdventure(id);
    document.querySelector("#vibe-check").scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  });
});

const tripForm = document.querySelector("#trip-form");
const tripResult = document.querySelector("#trip-result");
const resultName = document.querySelector("#result-name");
const resultCopy = document.querySelector("#result-copy");
const resultDays = document.querySelector("#result-days");
const resultBudget = document.querySelector("#result-budget");

tripForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(tripForm);
  const vibe = formData.get("vibe");
  const budget = formData.get("budget");
  const days = Number(formData.get("days"));
  const entries = Object.entries(adventures);
  const matches = entries.filter(
    ([, adventure]) =>
      (vibe === "surprise" || adventure.types.includes(vibe)) &&
      adventure.budgets.includes(budget),
  );
  const pool = matches.length ? matches : entries;
  const [id, adventure] = pool[Math.floor(Math.random() * pool.length)];

  resultName.textContent = adventure.name;
  resultCopy.textContent = adventure.copy;
  resultDays.textContent = `${days} ${days === 1 ? "day" : "days"}`;
  resultBudget.textContent = {
    low: "$ clever",
    medium: "$$ comfy",
    high: "$$$ treat mode",
  }[budget];
  tripResult.hidden = false;

  updateAdventure(id);
  tripResult.scrollIntoView({
    behavior: reducedMotion ? "auto" : "smooth",
    block: "center",
  });

  confetti({
    particleCount: 130,
    spread: 90,
    startVelocity: 42,
    colors: ["#ff5c35", "#f7f45b", "#1721a9", "#68e0c2", "#ffffff"],
    disableForReducedMotion: true,
  });
});

document.querySelector(".celebration-button").addEventListener("click", () => {
  confetti({
    particleCount: 180,
    spread: 120,
    origin: { y: 0.7 },
    colors: ["#ff5c35", "#f7f45b", "#1721a9", "#68e0c2"],
    disableForReducedMotion: true,
  });
});

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  siteNav.classList.toggle("is-open", !isOpen);
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    siteNav.classList.remove("is-open");
  });
});

document.querySelector("#year").textContent = new Date().getFullYear();

window.addEventListener("load", () => {
  map.invalidateSize();
});
