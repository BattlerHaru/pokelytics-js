const changeBtn = document.getElementById("btn_change");

const dataTempTypes = "/data/types.json";

const tempID = 985;

const getData = async (id = "25") => {
  try {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error(err);
  }
};

const getDataSpecie = async (id = "25") => {
  try {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`);

    const data = await res.json();
    return data;
  } catch (err) {
    console.error(err);
  }
};

const buildData = async (id = "25") => {
  const data = await getData(id);
  if (!data) {
    return;
  }
  const dataSpecie = await getDataSpecie(id);
  if (!dataSpecie) {
    return;
  }

  const descEntry =
    dataSpecie.flavor_text_entries
      .find((e) => e.language.name === "en")
      ?.flavor_text.replace(/\f/g, " ") || "No description found.";

  const stats = [0, 1, 2, 5, 4, 3].map((i) => ({
    name: data.stats[i].stat.name,
    base: data.stats[i].base_stat,
  }));

  const height = ((data.height * 0.328084).toFixed(2) * 0.3048).toFixed(2);
  const weight = ((data.weight * 0.220462).toFixed(2) * 0.4536).toFixed(1);

  return {
    id: data.id,
    name: data.name,
    alias: dataSpecie.genera.find((n) => n.language.name == "en").genus,
    types: data.types.map((t) => t.type.name),
    abilities: data.abilities.map((a) => ({
      name: a.ability.name,
      is_hidden: a.is_hidden,
    })),
    desc: descEntry,
    img: data.sprites.other["official-artwork"].front_default,
    stats,
    height,
    weight,
    gen: dataSpecie.generation.name,
  };
};

const judge = (stats) => {
  const canvas = document.getElementById("chart");

  const ctx = canvas.getContext("2d");

  const colorHexagonExternal = getComputedStyle(canvas).getPropertyValue(
    "--chart-hexagon-external"
  );
  const colorInside = getComputedStyle(canvas).getPropertyValue(
    "--chart-hexagon-inside"
  );
  const colorHexagonChart =
    getComputedStyle(canvas).getPropertyValue("--chart-hexagon");
  const colorHexagonChartLine = getComputedStyle(canvas).getPropertyValue(
    "--chart-hexagon-line"
  );
  const colorHexagonText =
    getComputedStyle(canvas).getPropertyValue("--chart-text");
  const textFontHexagon =
    getComputedStyle(canvas).getPropertyValue("--chart-text-font");
  const charTextSize =
    getComputedStyle(canvas).getPropertyValue("--chart-text-size");

  const center = { x: canvas.width / 2, y: canvas.height / 2 };

  const radius = 100;
  const maxStat = 255;
  const sides = stats.length;

  // Base Hexagon
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const angle = ((Math.PI * 2) / sides) * i - Math.PI / 2;
    const x = center.x + radius * Math.cos(angle);
    const y = center.y + radius * Math.sin(angle);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }

  ctx.closePath();
  ctx.strokeStyle = colorHexagonExternal.trim();
  ctx.lineWidth = 1;
  ctx.stroke();

  // Center Lines
  for (let i = 0; i < sides; i++) {
    const angle = ((Math.PI * 2) / sides) * i - Math.PI / 2;
    const x = center.x + radius * Math.cos(angle);
    const y = center.y + radius * Math.sin(angle);
    ctx.beginPath();
    ctx.moveTo(center.x, center.y);
    ctx.lineTo(x, y);
    ctx.strokeStyle = colorInside.trim();

    ctx.stroke();
  }

  // Polygon Stats
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const val = stats[i].base / maxStat;
    const angle = ((Math.PI * 2) / sides) * i - Math.PI / 2;
    const x = center.x + radius * val * Math.cos(angle);
    const y = center.y + radius * val * Math.sin(angle);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }

  ctx.closePath();
  ctx.fillStyle = colorHexagonChart.trim();
  ctx.fill();
  ctx.strokeStyle = colorHexagonChartLine.trim();
  ctx.stroke();

  // Tags: Name - Top / Value - Down
  ctx.fillStyle = colorHexagonText.trim();
  ctx.font = textFontHexagon.trim();
  for (let i = 0; i < sides; i++) {
    const angle = ((Math.PI * 2) / sides) * i - Math.PI / 2;
    const x = center.x + (radius + 20) * Math.cos(angle);
    const y = center.y + (radius + 20) * Math.sin(angle);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    let twoLines = false;

    // Name
    const lines = stats[i].name.split("-");
    lines.forEach((line, idx) => {
      ctx.fillText(line.toUpperCase(), x, y - 8 + idx * charTextSize * 1.1);
    });
    // ctx.fillText(stats[i].name, x, y - 8);

    let nameHeight = "";
    if (lines.length >= 2) {
      nameHeight = lines.length * charTextSize * 0.75;
    } else {
      nameHeight = lines.length * charTextSize * 0.4;
    }
    // Value
    ctx.fillText(stats[i].base, x, y + 8 + nameHeight);
  }
};

const getDataTypes = async () => {
  try {
    const res = await fetch(dataTempTypes);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error(err);
  }
};

const getTypeEffectiveness = (dataTypes, allTypes) => {
  const result = {};

  Object.keys(allTypes).forEach((type) => {
    result[type] = 1;
  });

  dataTypes.filter(Boolean).forEach((baseType) => {
    const relations = allTypes[baseType];
    if (!relations) return;

    const extractName = (t) => (typeof t === "string" ? t : t.name);

    relations.double_damage_from.forEach((t) => {
      const name = extractName(t);
      result[name] *= 2;
    });

    relations.half_damage_from.forEach((t) => {
      const name = extractName(t);
      result[name] *= 0.5;
    });

    relations.no_damage_from.forEach((t) => {
      const name = extractName(t);
      result[name] *= 0;
    });
  });

  return result;
};

const categorizeMultipliers = (effectiveness) => {
  const categories = [
    { name: "superWeek", types: [] },
    { name: "weak", types: [] },
    { name: "normalDamage", types: [] },
    { name: "resistant", types: [] },
    { name: "superResistant", types: [] },
    { name: "inmune", types: [] },
  ];

  for (const [type, value] of Object.entries(effectiveness)) {
    const category =
      value === 4
        ? "superWeek"
        : value === 2
        ? "weak"
        : value === 1
        ? "normalDamage"
        : value === 0.5
        ? "resistant"
        : value === 0.25
        ? "superResistant"
        : value === 0
        ? "inmune"
        : null;

    if (category) {
      const entry = categories.find((c) => c.name === category);
      entry.types.push(type);
    }
  }

  return categories;
};

const renderTable = async (types = []) => {
  const dataTypes = await getDataTypes();

  if (!dataTypes) {
    return;
  }

  let typeEffectiveness = getTypeEffectiveness(types, dataTypes);

  const categories = categorizeMultipliers(typeEffectiveness);

  const rows = document.querySelectorAll("#table_damages tr");

  categories.forEach((category, index) => {
    const td = rows[index]?.querySelector("td:nth-child(3)");
    if (!td) return;

    td.innerHTML = "";

    if (category.types.length === 0) {
      td.textContent = "None";
      return;
    }

    category.types.forEach((type) => {
      const span = document.createElement("span");
      span.className = `type ${type}`;
      span.textContent = type;
      td.appendChild(span);
    });
  });
};

const printData = (data) => {
  const txt_id = document.getElementById("txt_id");
  const txt_name = document.querySelectorAll(".txt_name");
  const txt_alias = document.getElementById("txt_alias");
  const txt_containerTypes = document.querySelector(".txt__types_container");
  const txt_containerAbilities = document.querySelector(
    ".txt__abilities_container"
  );
  const txt_desc = document.getElementById("txt_desc");
  const img = document.getElementById("img");
  const txt_height = document.getElementById("txt_height");
  const txt_weight = document.getElementById("txt_weight");
  const txt_gen = document.getElementById("txt_gen");

  txt_id.textContent = data.id;

  txt_name.forEach((el, i) => {
    el.textContent = data.name;
  });

  txt_alias.textContent = data.alias;

  txt_containerTypes.innerHTML = "";
  data.types.forEach((type) => {
    const span = document.createElement("span");
    span.textContent = type;
    span.classList.add("type", type);
    txt_containerTypes.appendChild(span);
  });

  txt_containerAbilities.innerHTML = "";
  data.abilities.forEach((ability) => {
    const span = document.createElement("span");
    span.textContent = ability.name;
    span.classList.add("ability");
    if (ability.is_hidden) span.classList.add("ability_hidden");
    txt_containerAbilities.appendChild(span);
  });

  txt_desc.textContent = data.desc;

  img.src = data.img;

  txt_height.textContent = `${data.height} mts`;
  txt_weight.textContent = `${data.weight} kg`;

  txt_gen.textContent = data.gen;
};

const dataBuiltResult = await buildData(tempID);

const printAllData = async (dataBuild) => {
  if (!dataBuild) {
    return;
  }
  printData(dataBuiltResult);
  judge(dataBuiltResult.stats);
  await renderTable(dataBuiltResult.types);
};

await printAllData(dataBuiltResult);

changeBtn.addEventListener("click", () => {
  const img = document.querySelector(".slider__img");
  const stats = document.querySelector(".slider__stats");

  const showingImg = getComputedStyle(img).display !== "none";

  if (showingImg) {
    img.style.display = "none";
    stats.style.display = "block";
  } else {
    img.style.display = "flex";
    stats.style.display = "none";
  }
});
