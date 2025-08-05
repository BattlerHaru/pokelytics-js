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
