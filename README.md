# Food delivery platform

Semester project for Advanced Databases (NoSQL), Astana IT University, group SE-2524.

- `docs/a3/`: Entity–Relationship Diagram and Collection Relationship Diagram (PNG and editable draw.io files)
- `data/samples/`: one sample document per collection, in MongoDB Extended JSON

Import a sample:

```bash
mongoimport --db food_delivery --collection orders data/samples/orders.json
```
