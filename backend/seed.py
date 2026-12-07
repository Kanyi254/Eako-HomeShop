from app import create_app, db
from app.models import User, Category, SiteSetting

app = create_app()

def seed_database():
    with app.app_context():
        # Drop and recreate all tables
        db.drop_all()
        db.create_all()
        print("✅ Database tables created!")

        # Create admin user
        admin = User.query.filter_by(username='admin').first()
        if not admin:
            admin = User(
                username='admin',
                email='admin@eakohomes.co.ke',
                role='admin',
                is_active=True
            )
            admin.set_password('admin123')
            db.session.add(admin)
            print("✅ Admin user created!")

        # Create root categories
        root_categories = [
            {'name': 'Home Furniture', 'slug': 'home'},
            {'name': 'Hotel Furniture', 'slug': 'hotel'},
            {'name': 'Restaurant Furniture', 'slug': 'restaurant'},
            {'name': 'Office Furniture', 'slug': 'office'},
            {'name': 'Outdoor Furniture', 'slug': 'outdoor'}
        ]

        for cat_data in root_categories:
            category = Category.query.filter_by(slug=cat_data['slug']).first()
            if not category:
                category = Category(
                    name=cat_data['name'],
                    slug=cat_data['slug'],
                    is_active=True
                )
                db.session.add(category)
                print(f"✅ Created category: {cat_data['name']}")

        db.session.commit()

        # Subcategories keyed by parent slug (Eako Homes focus areas)
        subcategories = {
            'home': [
                'Sofas', 'Beds & Bedroom', 'Dining Sets',
                'Coffee Tables', 'TV Consoles', 'Wardrobes'
            ],
            'hotel': [
                'Hotel Bedrooms', 'Lobby & Lounge',
                'Restaurant & Bar Seating', 'Conference'
            ],
            'restaurant': [
                'Dining Tables', 'Dining Chairs',
                'Bar Stools', 'Booth Seating'
            ],
            'office': [
                'Executive Desks', 'Workstations', 'Office Chairs',
                'Reception', 'Boardroom', 'Office Storage'
            ],
            'outdoor': [
                'Patio Sets', 'Garden Chairs',
                'Sun Loungers', 'Outdoor Tables'
            ]
        }

        for parent_slug, names in subcategories.items():
            parent = Category.query.filter_by(slug=parent_slug).first()
            if not parent:
                continue
            for sub_name in names:
                slug = sub_name.lower().replace(' & ', '-').replace(' ', '-')
                if not Category.query.filter_by(slug=slug).first():
                    sub = Category(
                        name=sub_name,
                        slug=slug,
                        parent_id=parent.id,
                        is_active=True
                    )
                    db.session.add(sub)
            print(f"✅ {parent.name} subcategories created!")

        # Create default settings
        default_settings = [
            ('site_name', 'Eako Homes', 'general'),
            ('site_description',
             'Premium home furniture, plus hotel, restaurant, office and outdoor furniture in Kenya.',
             'general'),
            ('whatsapp_number', '254725647647', 'whatsapp'),
            ('whatsapp_default_message',
             'Hello Eako Homes, I would like to enquire about your products and services.',
             'whatsapp'),
            ('phone_number', '+254725647647', 'contact'),
            ('email', 'hello@eakohomes.co.ke', 'contact'),
            ('address', 'Nairobi, Kenya', 'contact'),
        ]

        for key, value, group in default_settings:
            setting = SiteSetting.query.filter_by(setting_key=key).first()
            if not setting:
                setting = SiteSetting(
                    setting_key=key,
                    setting_value=value,
                    setting_group=group
                )
                db.session.add(setting)

        db.session.commit()
        print("✅ Default settings created!")
        print("✅ Database seeded successfully!")
        print("\n📝 Login credentials:")
        print("   Username: admin")
        print("   Password: admin123")

if __name__ == '__main__':
    seed_database()
