import json
import tempfile

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Permission
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client, SimpleTestCase, TestCase, override_settings
from django.urls import reverse

from .models import (
    AssociateOrganization,
    BidhanDocument,
    CentralCommitteeMember,
    ConstitutionContent,
    ContactMessage,
    Event,
    HistoryEntry,
    HistorySectionContent,
    HomeHeroContent,
    IntroductionContent,
    LeadershipMessage,
    MembershipApplication,
    NavigationCard,
    NepaliCalendarData,
    NewsItem,
    PastVictoriesContent,
    PolicyResearchContent,
    PoliticalCampaignContent,
    Project,
    UploadedAsset,
    VisionItem,
)
from .storage import UploadedAssetCloudinaryStorage


class UploadedAssetCloudinaryStorageTests(SimpleTestCase):
    def test_pdf_files_use_raw_cloudinary_resources(self):
        storage = UploadedAssetCloudinaryStorage()

        self.assertEqual(storage._get_resource_type("uploads/report.pdf"), "raw")

    def test_images_use_image_cloudinary_resources(self):
        storage = UploadedAssetCloudinaryStorage()

        self.assertEqual(storage._get_resource_type("uploads/photo.PNG"), "image")


class AssociateOrganizationTests(TestCase):
    def test_existing_organization_is_seeded_from_frontend_data(self):
        organization = AssociateOrganization.objects.get(pk="IMPWO")

        self.assertEqual(
            organization.name,
            "Independent Media and Printing Worker's Organization",
        )
        self.assertEqual(organization.sector, "Media & Printing")
        self.assertEqual(organization.short_name, "IMPWO")
        self.assertEqual(organization.logo, "/logo.png")


class WebsiteContentImportTests(TestCase):
    def test_all_frontend_datasets_are_seeded(self):
        self.assertEqual(BidhanDocument.objects.count(), 1)
        self.assertEqual(CentralCommitteeMember.objects.count(), 1)
        self.assertEqual(ConstitutionContent.objects.count(), 1)
        self.assertEqual(NepaliCalendarData.objects.get(pk=2084).month_name, "वैशाख")
        self.assertEqual(Event.objects.count(), 3)
        self.assertEqual(NavigationCard.objects.count(), 6)
        self.assertEqual(HistoryEntry.objects.count(), 6)
        self.assertTrue(HistorySectionContent.objects.filter(pk="main").exists())
        self.assertEqual(IntroductionContent.objects.count(), 1)
        self.assertEqual(LeadershipMessage.objects.count(), 2)
        self.assertEqual(NewsItem.objects.count(), 4)
        self.assertEqual(len(PastVictoriesContent.objects.get().victories), 4)
        self.assertEqual(len(PolicyResearchContent.objects.get().sections), 5)
        self.assertEqual(PoliticalCampaignContent.objects.get().campaigns, [])
        self.assertEqual(Project.objects.count(), 3)
        self.assertEqual(VisionItem.objects.count(), 6)
        self.assertEqual(HomeHeroContent.objects.get(pk="main").title, "WELCOME")

        document = BidhanDocument.objects.get(pk="IMPWO-bidhan")
        self.assertEqual(document.organization_id, "IMPWO")
        self.assertEqual(VisionItem.objects.get(pk=1).icon, "TrendingUp")
        self.assertEqual(NavigationCard.objects.get(pk=1).button_label, "Find Out More")


class WebsiteContentApiTests(TestCase):
    dataset_routes = {
        "homepage-hero": "homeHeroContent",
        "associate-organizations": "associateOrganizations",
        "bidhan-documents": "bidhanDocuments",
        "central-committee-members": "centralCommitteeMembers",
        "constitution": "constitutionData",
        "nepali-calendar": "nepaliCalendarData",
        "events": "eventsData",
        "navigation-cards": "navPageCards",
        "history": "historyData",
        "history-section": "historySection",
        "introduction": "introductionData",
        "leadership-messages": "leadershipMessages",
        "news": "newsItems",
        "past-victories": "pastVictoriesData",
        "policy-research": "policyResearchData",
        "political-campaigns": "politicalCampaignData",
        "projects": "projectsData",
        "vision": "visionData",
    }

    def test_combined_and_per_dataset_routes_return_all_frontend_exports(self):
        response = self.client.get("/api/content/")

        self.assertEqual(response.status_code, 200)
        content = response.json()
        self.assertSetEqual(set(content), set(self.dataset_routes.values()))
        self.assertEqual(
            content["eventsData"][0]["dateTime"],
            "2027-05-01T10:00:00+05:45",
        )
        self.assertEqual(
            [project["id"] for project in content["projectsData"]],
            [
                "worker-rights-education",
                "safe-workplaces-initiative",
                "women-in-union-leadership",
            ],
        )
        self.assertEqual(
            [leader["id"] for leader in content["leadershipMessages"]],
            ["president", "vice-president"],
        )

        for route, export_name in self.dataset_routes.items():
            with self.subTest(dataset=route):
                dataset_response = self.client.get(f"/api/content/{route}/")
                self.assertEqual(dataset_response.status_code, 200)
                self.assertEqual(
                    dataset_response.json(),
                    {export_name: content[export_name]},
                )

    def test_content_item_route_returns_one_record(self):
        response = self.client.get(
            "/api/content/events/national-workers-assembly/"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json()["id"],
            "national-workers-assembly",
        )

    def test_content_api_is_read_only_and_reports_unknown_items(self):
        post_response = self.client.post("/api/content/")
        missing_dataset = self.client.get("/api/content/not-a-dataset/")
        missing_item = self.client.get("/api/content/events/not-an-event/")

        self.assertEqual(post_response.status_code, 405)
        self.assertEqual(post_response["Allow"], "GET")
        self.assertEqual(missing_dataset.status_code, 404)
        self.assertEqual(missing_item.status_code, 404)


class FrontendRouteContentApiTests(TestCase):
    def test_frontend_page_routes_return_their_page_datasets(self):
        routes = {
            "/api/pages/": {
                "homeHeroContent",
                "navPageCards",
                "historyData",
                "historySection",
                "visionData",
                "newsItems",
            },
            "/api/pages/About_us/associate-organization/": {"associateOrganizations"},
            "/api/pages/About_us/bidhan/": {"bidhanDocuments"},
            "/api/pages/About_us/central-committee/": {"centralCommitteeMembers"},
            "/api/pages/About_us/introduction/": {"introductionData"},
            "/api/pages/events/": {"nepaliCalendarData", "eventsData"},
            "/api/pages/Newsroom/": {"newsItems"},
            "/api/pages/campaigns/current/": {"politicalCampaignData"},
            "/api/pages/campaigns/past/": {"pastVictoriesData"},
            "/api/pages/policy/": {"policyResearchData", "constitutionData"},
            "/api/pages/projects/": {"projectsData"},
        }

        for route, expected_keys in routes.items():
            with self.subTest(route=route):
                response = self.client.get(route)
                self.assertEqual(response.status_code, 200)
                self.assertSetEqual(set(response.json()), expected_keys)

    def test_frontend_detail_routes_match_dynamic_page_ids(self):
        routes = {
            "/api/pages/About_us/associate-organization/IMPWO/": "IMPWO",
            "/api/pages/About_us/bidhan/IMPWO-bidhan/": "IMPWO-bidhan",
            "/api/pages/About_us/central-committee/1/": 1,
            "/api/pages/events/national-workers-assembly/": "national-workers-assembly",
            "/api/pages/projects/worker-rights-education/": "worker-rights-education",
        }

        for route, expected_id in routes.items():
            with self.subTest(route=route):
                response = self.client.get(route)
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.json()["id"], expected_id)

        chairman = self.client.get(
            "/api/pages/About_us/message-from-chairman/"
        )
        general_secretary = self.client.get(
            "/api/pages/About_us/message-from-general-secretary/"
        )
        self.assertEqual(chairman.json()["id"], "president")
        self.assertEqual(general_secretary.json()["id"], "vice-president")

    def test_frontend_page_content_routes_are_read_only(self):
        response = self.client.post("/api/pages/")

        self.assertEqual(response.status_code, 405)
        self.assertEqual(response["Allow"], "GET")


class AdminApiTests(TestCase):
    def test_staff_login_session_and_logout(self):
        client = Client(enforce_csrf_checks=True)
        csrf_response = client.get("/api/admin/csrf/")
        csrf_token = csrf_response.json()["csrfToken"]
        user = get_user_model().objects.create_superuser(
            username="panel-admin",
            email="admin@example.com",
            password="secure-test-password",
        )

        login_response = client.post(
            "/api/admin/login/",
            data=json.dumps(
                {"username": user.username, "password": "secure-test-password"}
            ),
            content_type="application/json",
            HTTP_X_CSRFTOKEN=csrf_token,
            HTTP_ORIGIN="http://localhost:3000",
        )
        self.assertEqual(login_response.status_code, 200)
        self.assertEqual(client.get("/api/admin/session/").status_code, 200)
        self.assertEqual(client.get("/api/admin/submissions/").status_code, 200)

        logout_response = client.post(
            "/api/admin/logout/",
            data="{}",
            content_type="application/json",
            HTTP_X_CSRFTOKEN=login_response.json()["csrfToken"],
            HTTP_ORIGIN="http://localhost:3000",
        )
        self.assertEqual(logout_response.status_code, 200)
        self.assertEqual(client.get("/api/admin/session/").status_code, 401)

    def test_submissions_require_staff_authentication(self):
        response = self.client.get("/api/admin/submissions/")
        self.assertEqual(response.status_code, 401)

    def test_non_staff_user_cannot_log_in_to_admin_api(self):
        user = get_user_model().objects.create_user(
            username="regular-user",
            password="secure-test-password",
        )

        response = self.client.post(
            "/api/admin/login/",
            data=json.dumps(
                {"username": user.username, "password": "secure-test-password"}
            ),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.client.get("/api/admin/session/").status_code, 401)

    def test_staff_only_sees_records_with_model_view_permission(self):
        ContactMessage.objects.create(
            name="Worker One",
            email="worker@example.com",
            subject="Question",
            message="Please contact me.",
        )
        user = get_user_model().objects.create_user(
            username="limited-admin",
            password="secure-test-password",
            is_staff=True,
        )
        self.client.force_login(user)

        response = self.client.get("/api/admin/submissions/")

        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.json()["permissions"]["contact_messages"])
        self.assertEqual(response.json()["contact_messages"], [])
        self.assertEqual(response.json()["counts"]["contact_messages"], 0)

    def test_submission_pages_require_authentication_and_view_permission(self):
        unauthenticated = self.client.get(
            "/api/admin/submissions/contact-messages/"
        )
        unauthenticated_delete = self.client.delete(
            "/api/admin/submissions/contact-messages/1/"
        )
        self.assertEqual(unauthenticated.status_code, 401)
        self.assertEqual(unauthenticated_delete.status_code, 401)

        user = get_user_model().objects.create_user(
            username="no-submission-permission",
            password="secure-test-password",
            is_staff=True,
        )
        self.client.force_login(user)
        forbidden = self.client.get(
            "/api/admin/submissions/contact-messages/"
        )
        forbidden_detail = self.client.get(
            "/api/admin/submissions/contact-messages/1/"
        )
        forbidden_delete = self.client.delete(
            "/api/admin/submissions/contact-messages/1/"
        )
        self.assertEqual(forbidden.status_code, 403)
        self.assertEqual(forbidden_detail.status_code, 403)
        self.assertEqual(forbidden_delete.status_code, 403)

    def test_staff_can_delete_contact_and_membership_submissions(self):
        admin_user = get_user_model().objects.create_superuser(
            username="submission-delete-admin",
            email="submission-delete@example.com",
            password="secure-test-password",
        )
        self.client.force_login(admin_user)
        contact = ContactMessage.objects.create(
            name="Worker One",
            email="worker@example.com",
            subject="Question",
            message="Please contact me.",
        )
        application = MembershipApplication.objects.create(
            full_name="Worker Two",
            email="worker2@example.com",
            phone="+977 9800000000",
            organization="Local Union",
            membership_type=MembershipApplication.MembershipType.ASSOCIATE_TRADE_UNION,
            message="I would like to join.",
        )

        deleted_contact = self.client.delete(
            f"/api/admin/submissions/contact-messages/{contact.pk}/"
        )
        deleted_application = self.client.delete(
            f"/api/admin/submissions/membership-applications/{application.pk}/"
        )

        self.assertEqual(deleted_contact.status_code, 200)
        self.assertEqual(deleted_application.status_code, 200)
        self.assertFalse(ContactMessage.objects.filter(pk=contact.pk).exists())
        self.assertFalse(MembershipApplication.objects.filter(pk=application.pk).exists())

    def test_submission_delete_requires_csrf_token(self):
        client = Client(enforce_csrf_checks=True)
        admin_user = get_user_model().objects.create_superuser(
            username="submission-csrf-admin",
            email="submission-csrf@example.com",
            password="secure-test-password",
        )
        contact = ContactMessage.objects.create(
            name="Worker One",
            email="worker@example.com",
            subject="Question",
            message="Please contact me.",
        )
        client.force_login(admin_user)

        csrf_token = client.get("/api/admin/csrf/").json()["csrfToken"]
        forbidden = client.delete(
            f"/api/admin/submissions/contact-messages/{contact.pk}/"
        )
        deleted = client.delete(
            f"/api/admin/submissions/contact-messages/{contact.pk}/",
            HTTP_X_CSRFTOKEN=csrf_token,
            HTTP_ORIGIN="http://localhost:3000",
        )

        self.assertEqual(forbidden.status_code, 403)
        self.assertEqual(deleted.status_code, 200)
        self.assertFalse(ContactMessage.objects.filter(pk=contact.pk).exists())

    def test_submission_pages_paginate_and_return_details(self):
        admin_user = get_user_model().objects.create_superuser(
            username="submission-admin",
            email="submission-admin@example.com",
            password="secure-test-password",
        )
        self.client.force_login(admin_user)
        for index in range(26):
            ContactMessage.objects.create(
                name=f"Worker {index}",
                email=f"worker{index}@example.com",
                subject="Question",
                message=f"Message {index}",
            )
        application = MembershipApplication.objects.create(
            full_name="Worker Applicant",
            email="applicant@example.com",
            phone="+977 9800000000",
            organization="Local Union",
            membership_type=MembershipApplication.MembershipType.ASSOCIATE_TRADE_UNION,
            message="Please review my application.",
        )

        first_page = self.client.get(
            "/api/admin/submissions/contact-messages/?page=1"
        )
        second_page = self.client.get(
            "/api/admin/submissions/contact-messages/?page=2"
        )
        membership_detail = self.client.get(
            f"/api/admin/submissions/membership-applications/{application.pk}/"
        )

        self.assertEqual(first_page.status_code, 200)
        self.assertEqual(first_page.json()["count"], 26)
        self.assertEqual(len(first_page.json()["items"]), 25)
        self.assertEqual(first_page.json()["total_pages"], 2)
        self.assertTrue(first_page.json()["can_delete"])
        self.assertEqual(second_page.status_code, 200)
        self.assertEqual(len(second_page.json()["items"]), 1)
        self.assertEqual(membership_detail.status_code, 200)
        self.assertEqual(
            membership_detail.json()["item"]["membership_type"],
            MembershipApplication.MembershipType.ASSOCIATE_TRADE_UNION,
        )
        self.assertEqual(
            membership_detail.json()["item"]["message"],
            "Please review my application.",
        )
        self.assertTrue(membership_detail.json()["can_delete"])

    def test_staff_with_view_permission_but_without_delete_cannot_delete_submissions(self):
        user = get_user_model().objects.create_user(
            username="view-only-submissions",
            password="secure-test-password",
            is_staff=True,
        )
        user.user_permissions.add(
            Permission.objects.get(
                content_type__app_label="situc",
                codename="view_contactmessage",
            )
        )
        contact = ContactMessage.objects.create(
            name="Worker One",
            email="worker@example.com",
            subject="Question",
            message="Please contact me.",
        )
        self.client.force_login(user)

        listing = self.client.get("/api/admin/submissions/contact-messages/")
        detail = self.client.get(
            f"/api/admin/submissions/contact-messages/{contact.pk}/"
        )
        deletion = self.client.delete(
            f"/api/admin/submissions/contact-messages/{contact.pk}/"
        )

        self.assertEqual(listing.status_code, 200)
        self.assertFalse(listing.json()["can_delete"])
        self.assertEqual(detail.status_code, 200)
        self.assertFalse(detail.json()["can_delete"])
        self.assertEqual(deletion.status_code, 403)
        self.assertTrue(ContactMessage.objects.filter(pk=contact.pk).exists())

    def test_submission_page_rejects_invalid_page_and_missing_detail(self):
        admin_user = get_user_model().objects.create_superuser(
            username="submission-admin-errors",
            email="submission-errors@example.com",
            password="secure-test-password",
        )
        self.client.force_login(admin_user)

        invalid_page = self.client.get(
            "/api/admin/submissions/contact-messages/?page=invalid"
        )
        missing_detail = self.client.get(
            "/api/admin/submissions/contact-messages/9999/"
        )

        self.assertEqual(invalid_page.status_code, 400)
        self.assertEqual(missing_detail.status_code, 404)

    def test_content_management_requires_staff_authentication(self):
        response = self.client.get("/api/admin/content/")
        self.assertEqual(response.status_code, 401)

    def test_superuser_can_add_staff_user_without_granting_superuser_access(self):
        admin_user = get_user_model().objects.create_superuser(
            username="user-creator",
            email="creator@example.com",
            password="secure-test-password",
        )
        self.client.force_login(admin_user)

        response = self.client.post(
            "/api/admin/users/",
            data=json.dumps(
                {
                    "username": "new-content-editor",
                    "email": "editor@example.com",
                    "password": "Dandelion!73-Telescope-Market",
                }
            ),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 201)
        new_user = get_user_model().objects.get(username="new-content-editor")
        self.assertTrue(new_user.is_staff)
        self.assertFalse(new_user.is_superuser)
        self.assertTrue(new_user.check_password("Dandelion!73-Telescope-Market"))

    def test_staff_without_add_user_permission_cannot_create_users(self):
        staff_user = get_user_model().objects.create_user(
            username="limited-user-creator",
            password="secure-test-password",
            is_staff=True,
        )
        self.client.force_login(staff_user)

        response = self.client.post(
            "/api/admin/users/",
            data=json.dumps(
                {
                    "username": "unauthorized-editor",
                    "email": "editor@example.com",
                    "password": "Dandelion!73-Telescope-Market",
                }
            ),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 403)
        self.assertFalse(get_user_model().objects.filter(username="unauthorized-editor").exists())

    def test_staff_can_change_their_password_and_keep_their_session(self):
        user = get_user_model().objects.create_superuser(
            username="password-admin",
            email="password@example.com",
            password="Original-Admin-Password-984!",
        )
        self.client.force_login(user)

        response = self.client.post(
            "/api/admin/change-password/",
            data=json.dumps(
                {
                    "currentPassword": "Original-Admin-Password-984!",
                    "newPassword": "Dandelion!77-Mountain-Cassette",
                }
            ),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 200)
        user.refresh_from_db()
        self.assertFalse(user.check_password("Original-Admin-Password-984!"))
        self.assertTrue(user.check_password("Dandelion!77-Mountain-Cassette"))
        self.assertEqual(self.client.get("/api/admin/session/").status_code, 200)

    def test_change_password_rejects_an_incorrect_current_password(self):
        user = get_user_model().objects.create_superuser(
            username="incorrect-password-admin",
            email="incorrect-password@example.com",
            password="Original-Admin-Password-984!",
        )
        self.client.force_login(user)

        response = self.client.post(
            "/api/admin/change-password/",
            data=json.dumps(
                {
                    "currentPassword": "wrong-current-password",
                    "newPassword": "Dandelion!77-Mountain-Cassette",
                }
            ),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 400)
        user.refresh_from_db()
        self.assertTrue(user.check_password("Original-Admin-Password-984!"))

    def test_content_index_returns_dataset_schemas_and_permissions(self):
        user = get_user_model().objects.create_superuser(
            username="schema-admin",
            email="schema@example.com",
            password="secure-test-password",
        )
        self.client.force_login(user)

        response = self.client.get("/api/admin/content/")

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["canUpload"])
        datasets = {item["slug"]: item for item in response.json()["datasets"]}
        self.assertIn("projects", datasets)
        self.assertTrue(datasets["projects"]["permissions"]["change"])
        self.assertEqual(datasets["navigation-cards"]["name"], "Homepage feature cards")
        self.assertEqual(datasets["history"]["name"], "Homepage timeline events")
        self.assertEqual(
            datasets["history-section"]["name"],
            "Homepage timeline settings",
        )
        self.assertEqual(
            {field["name"] for field in datasets["history-section"]["fields"]},
            {"eyebrow", "title", "milestoneLabel"},
        )
        card_image = next(
            field
            for field in datasets["navigation-cards"]["fields"]
            if field["name"] == "image"
        )
        self.assertTrue(card_image["uploadable"])
        self.assertEqual(card_image["uploadType"], "image")
        self.assertEqual(
            {field["name"] for field in datasets["projects"]["fields"]},
            {
                "id",
                "code",
                "title",
                "category",
                "status",
                "timeframe",
                "location",
                "photo",
                "photoAlt",
                "summary",
                "description",
                "objectives",
                "activities",
                "outcome",
            },
        )

    def test_admin_can_update_timeline_settings(self):
        user = get_user_model().objects.create_superuser(
            username="timeline-admin",
            email="timeline@example.com",
            password="secure-test-password",
        )
        self.client.force_login(user)

        response = self.client.put(
            "/api/admin/content/history-section/",
            data=json.dumps(
                {
                    "eyebrow": "OUR HISTORY",
                    "title": "A Journey Together",
                    "milestoneLabel": "KEY MOMENT",
                }
            ),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 200)
        section = HistorySectionContent.objects.get(pk="main")
        self.assertEqual(section.eyebrow, "OUR HISTORY")
        self.assertEqual(section.title, "A Journey Together")
        self.assertEqual(section.milestone_label, "KEY MOMENT")

    def test_feature_card_photo_upload_is_saved_and_returned_by_public_api(self):
        user = get_user_model().objects.create_superuser(
            username="feature-card-admin",
            email="feature-card@example.com",
            password="secure-test-password",
        )
        self.client.force_login(user)
        image = SimpleUploadedFile(
            "feature-card.png",
            b"\x89PNG\r\n\x1a\n",
            content_type="image/png",
        )

        with tempfile.TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                upload = self.client.post("/api/admin/uploads/", {"file": image})
                self.assertEqual(upload.status_code, 201)
                image_url = upload.json()["url"]
                update = self.client.put(
                    "/api/admin/content/navigation-cards/?id=1",
                    data=json.dumps(
                        {"image": image_url, "buttonLabel": "Explore"}
                    ),
                    content_type="application/json",
                )

        self.assertEqual(update.status_code, 200)
        self.assertEqual(NavigationCard.objects.get(pk=1).image, image_url)
        homepage = self.client.get("/api/pages/").json()
        self.assertEqual(homepage["navPageCards"][0]["image"], image_url)
        self.assertEqual(homepage["navPageCards"][0]["buttonLabel"], "Explore")

    def test_staff_can_update_homepage_hero_photo_and_text(self):
        user = get_user_model().objects.create_superuser(
            username="hero-admin",
            email="hero@example.com",
            password="secure-test-password",
        )
        self.client.force_login(user)

        response = self.client.put(
            "/api/admin/content/homepage-hero/",
            data=json.dumps(
                {
                    "title": "Welcome workers",
                    "subtitle": "A stronger worker movement",
                    "imageUrl": "/media/uploads/hero.jpg",
                    "imageAlt": "Workers at a union gathering",
                }
            ),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 200)
        hero = HomeHeroContent.objects.get(pk="main")
        self.assertEqual(hero.title, "Welcome workers")
        self.assertEqual(hero.image_url, "/media/uploads/hero.jpg")
        self.assertEqual(
            self.client.get("/api/content/").json()["homeHeroContent"]["imageUrl"],
            "/media/uploads/hero.jpg",
        )

    def test_staff_can_create_update_and_delete_content_records(self):
        user = get_user_model().objects.create_superuser(
            username="content-admin",
            email="content@example.com",
            password="secure-test-password",
        )
        self.client.force_login(user)
        record = {"id": 99, "title": "New objective", "desc": "A test objective.", "icon": "Star"}

        created = self.client.post(
            "/api/admin/content/vision/",
            data=json.dumps(record),
            content_type="application/json",
        )
        self.assertEqual(created.status_code, 201)
        self.assertEqual(VisionItem.objects.get(pk=99).title, "New objective")

        updated = self.client.put(
            "/api/admin/content/vision/?id=99",
            data=json.dumps({"title": "Updated objective"}),
            content_type="application/json",
        )
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(VisionItem.objects.get(pk=99).title, "Updated objective")

        deleted = self.client.delete("/api/admin/content/vision/?id=99")
        self.assertEqual(deleted.status_code, 200)
        self.assertFalse(VisionItem.objects.filter(pk=99).exists())

    def test_json_import_replaces_dataset_and_validates_before_writing(self):
        user = get_user_model().objects.create_superuser(
            username="import-admin",
            email="import@example.com",
            password="secure-test-password",
        )
        self.client.force_login(user)
        records = [
            {"id": 1, "title": "Imported one", "desc": "First.", "icon": "Star"},
            {"id": 2, "title": "Imported two", "desc": "Second.", "icon": "Heart"},
        ]

        response = self.client.post(
            "/api/admin/content/vision/import/",
            data=json.dumps({"data": records}),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["imported"], 2)
        self.assertEqual(VisionItem.objects.count(), 2)
        self.assertEqual(VisionItem.objects.get(pk=1).title, "Imported one")

        invalid_response = self.client.post(
            "/api/admin/content/vision/import/",
            data=json.dumps(
                {
                    "data": [
                        {"id": 3, "title": "Valid but not saved", "desc": "Third.", "icon": "Star"},
                        {"id": 4, "title": "", "desc": "Missing a title.", "icon": "Heart"},
                    ]
                }
            ),
            content_type="application/json",
        )

        self.assertEqual(invalid_response.status_code, 400)
        self.assertEqual(VisionItem.objects.count(), 2)
        self.assertFalse(VisionItem.objects.filter(pk=3).exists())

    def test_staff_without_content_permissions_cannot_write(self):
        user = get_user_model().objects.create_user(
            username="limited-content-admin",
            password="secure-test-password",
            is_staff=True,
        )
        self.client.force_login(user)

        response = self.client.post(
            "/api/admin/content/vision/",
            data=json.dumps(
                {"id": 99, "title": "Denied", "desc": "No permission.", "icon": "Star"}
            ),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 403)
        self.assertFalse(VisionItem.objects.filter(pk=99).exists())

    def test_authenticated_user_can_upload_valid_asset_to_media_storage(self):
        user = get_user_model().objects.create_superuser(
            username="upload-admin",
            email="upload@example.com",
            password="secure-test-password",
        )
        self.client.force_login(user)
        image = SimpleUploadedFile(
            "worker.png",
            b"\x89PNG\r\n\x1a\n",
            content_type="image/png",
        )

        with tempfile.TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                response = self.client.post(
                    "/api/admin/uploads/",
                    {"file": image},
                )
                self.assertEqual(response.status_code, 201)
                self.assertEqual(UploadedAsset.objects.count(), 1)
                asset = UploadedAsset.objects.get()
                self.assertEqual(asset.original_name, "worker.png")
                self.assertTrue(asset.file.storage.exists(asset.file.name))
                self.assertEqual(response.json()["url"], asset.file.url)

    def test_upload_rejects_mismatched_or_unsupported_files(self):
        user = get_user_model().objects.create_superuser(
            username="bad-upload-admin",
            email="bad-upload@example.com",
            password="secure-test-password",
        )
        self.client.force_login(user)
        file = SimpleUploadedFile(
            "payload.svg",
            b"<svg></svg>",
            content_type="image/svg+xml",
        )

        response = self.client.post("/api/admin/uploads/", {"file": file})

        self.assertEqual(response.status_code, 400)
        self.assertEqual(UploadedAsset.objects.count(), 0)


class AdminAuthenticationTests(TestCase):
    def test_admin_requires_staff_login_and_supports_logout(self):
        admin_url = reverse("admin:index")
        response = self.client.get(admin_url)
        self.assertRedirects(response, f"{reverse('admin:login')}?next={admin_url}")

        user = get_user_model().objects.create_user(
            username="site-admin",
            password="secure-test-password",
            is_staff=True,
        )
        self.assertTrue(self.client.login(username=user.username, password="secure-test-password"))
        self.assertEqual(self.client.get(admin_url).status_code, 200)

        self.client.post(reverse("admin:logout"))
        response = self.client.get(admin_url)
        self.assertRedirects(response, f"{reverse('admin:login')}?next={admin_url}")


class ContactApiTests(TestCase):
    def test_contact_message_is_saved(self):
        response = self.client.post(
            "/api/contact/",
            data=json.dumps(
                {
                    "name": "Worker One",
                    "email": "worker@example.com",
                    "subject": "Question",
                    "message": "Please contact me.",
                }
            ),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(ContactMessage.objects.count(), 1)

    def test_invalid_contact_message_is_not_saved(self):
        response = self.client.post(
            "/api/contact/",
            data=json.dumps(
                {"name": "Worker One", "email": "not-an-email", "subject": "", "message": ""}
            ),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_membership_application_is_saved(self):
        response = self.client.post(
            "/api/membership/",
            data=json.dumps(
                {
                    "full_name": "Worker Two",
                    "email": "worker2@example.com",
                    "phone": "+977 9800000000",
                    "organization": "Local Union",
                    "membership_type": "Associate Trade Union",
                    "message": "I would like to join.",
                }
            ),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(MembershipApplication.objects.count(), 1)
        self.assertEqual(
            MembershipApplication.objects.get().membership_type,
            MembershipApplication.MembershipType.ASSOCIATE_TRADE_UNION,
        )

    def test_api_rejects_non_object_json_and_non_post_methods(self):
        invalid_body = self.client.post(
            "/api/contact/", data="[]", content_type="application/json"
        )
        wrong_method = self.client.get("/api/contact/")

        self.assertEqual(invalid_body.status_code, 400)
        self.assertEqual(wrong_method.status_code, 405)
