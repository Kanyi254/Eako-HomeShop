"""Remove a category (and all of its descendants) by slug.

Refuses to remove a category tree that still contains products so no catalogue
data is lost silently. Safe to run on an existing database.

Usage (from the ``backend`` directory):
    venv/bin/python scripts/remove_category.py hotel
"""
import sys
from app import create_app, db
from app.models.category import Category


def collect_tree(node):
    nodes = [node]
    for child in node.children:
        nodes.extend(collect_tree(child))
    return nodes


def remove_category(slug):
    app = create_app()
    with app.app_context():
        category = Category.query.filter_by(slug=slug).first()
        if not category:
            print(f"Category '{slug}' not found. Nothing to do.")
            return

        nodes = collect_tree(category)

        for node in nodes:
            if node.products.count() > 0:
                print(
                    f"Cannot remove '{slug}': sub-category '{node.name}' still "
                    f"has {node.products.count()} product(s). Move or delete those first."
                )
                return

        # Delete children before parents to satisfy the self-referential FK.
        for node in reversed(nodes):
            db.session.delete(node)

        db.session.commit()
        print(f"Removed '{slug}' and {len(nodes) - 1} sub-category(ies).")


if __name__ == '__main__':
    target = sys.argv[1] if len(sys.argv) > 1 else 'hotel'
    remove_category(target)
