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
