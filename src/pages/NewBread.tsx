import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../store/Store";

export function NewBread() {
  const navigate = useNavigate();
  const { createBread } = useStore();
  const [name, setName] = useState("");
  const [style, setStyle] = useState("");
  const [description, setDescription] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const bread = await createBread({
      name,
      style: style || "Custom bread",
      description:
        description ||
        "A main bread lineage for formulas, experiments, and graded bakes.",
    });
    navigate(`/breads/${bread.id}`);
  }

  return (
    <div>
      <p className="muted">
        <Link to="/">Library</Link> / New bread
      </p>
      <h1 className="page-title">New main bread</h1>
      <p className="page-lead">
        Create the stable identity first — Skagenslapper, country loaf, bagels.
        Formulas and graded attempts live underneath it.
      </p>
      <form className="panel" onSubmit={onSubmit} style={{ maxWidth: 520 }}>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Skagenslapper"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="style">Style</label>
          <input
            id="style"
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            placeholder="Soft wheat flatbread"
          />
        </div>
        <div className="field">
          <label htmlFor="desc">Description</label>
          <textarea
            id="desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What are you chasing with this bread?"
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Create bread
        </button>
      </form>
    </div>
  );
}
