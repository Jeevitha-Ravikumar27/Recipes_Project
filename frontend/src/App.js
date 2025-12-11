import React, {useEffect, useState} from 'react';


function Stars({value}){
  const v = Math.round(value || 0);
  return <span>{'★'.repeat(v)}{'☆'.repeat(5-v)}</span>;
}

export default function App(){
  const [recipes, setRecipes] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [selected, setSelected] = useState(null);
  const [qTitle, setQTitle] = useState('');

  useEffect(()=>{
    fetch(`/api/recipes?page=${page}&limit=${limit}`)
      .then(r=>r.json()).then(j=> setRecipes(j.data || j.data===undefined ? j.data || j.data : j.data));
  }, [page, limit]);

  // NOTE: simple search by title using /search endpoint
  async function doSearch(){
    const params = new URLSearchParams();
    if (qTitle) params.append('title', qTitle);
    const res = await fetch('/api/recipes/search?'+params.toString());
    const json = await res.json();
    setRecipes(json.data || json.data===undefined ? json.data || json.data : json.data);
  }

  return (
    <div className="container">
      <h1>Recipes - MERN Demo</h1>
      <div className="controls">
        <input placeholder="search title..." value={qTitle} onChange={e=>setQTitle(e.target.value)} />
        <button onClick={doSearch}>Search</button>
        <label>Per page:
          <select value={limit} onChange={e=>setLimit(Number(e.target.value))}>
            <option value={15}>15</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </label>
      </div>

      <table className="recipes">
        <thead><tr><th>Title</th><th>Cuisine</th><th>Rating</th><th>Total Time</th><th>Serves</th></tr></thead>
        <tbody>
          {recipes && recipes.length ? recipes.map(r=>(
            <tr key={r._id || r.id} onClick={()=>setSelected(r)}>
              <td title={r.title}>{r.title && r.title.length>40 ? r.title.slice(0,40)+'...' : r.title}</td>
              <td>{r.cuisine}</td>
              <td><Stars value={Math.round((r.rating||0)*1)/1} /></td>
              <td>{r.total_time}</td>
              <td>{r.serves}</td>
            </tr>
          )) : <tr><td colSpan="5">No results</td></tr>}
        </tbody>
      </table>

      {selected && <div className="drawer">
        <button className="close" onClick={()=>setSelected(null)}>Close</button>
        <h2>{selected.title} — {selected.cuisine}</h2>
        <p><strong>Description:</strong> {selected.description}</p>
        <div>
          <strong>Total Time:</strong> {selected.total_time}
          <details>
            <summary>Show prep / cook times</summary>
            <div>Prep: {selected.prep_time} | Cook: {selected.cook_time}</div>
          </details>
        </div>
        <div className="nutri">
          <h3>Nutrition</h3>
          <table>
            <tbody>
              {selected.nutrients ? Object.entries(selected.nutrients).map(([k,v])=>(
                <tr key={k}><td>{k}</td><td>{v}</td></tr>
              )) : <tr><td colSpan="2">No nutrition data</td></tr>}
            </tbody>
          </table>
        </div>
      </div>}
    </div>
  );
}