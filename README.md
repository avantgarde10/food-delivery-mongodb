# Food delivery platform

Semester project for Advanced Databases (NoSQL), Astana IT University, group SE-2524.

- `docs/a3/`: Entity–Relationship Diagram and Collection Relationship Diagram (PNG and editable draw.io files)
- `data/samples/`: one sample document per collection, in MongoDB Extended JSON
- `data/`: data generator, loading scripts and reference check, see [data/README.md](data/README.md)
- `queries/midterm/`: midterm queries, one per file
- `docs/midterm/`: texts for the midterm report

Import a sample:

```bash
mongoimport --db food_delivery --collection orders data/samples/orders.json
```
