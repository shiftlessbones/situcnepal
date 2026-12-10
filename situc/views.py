import json
from pathlib import Path

from django.contrib.auth import (
    authenticate,
    get_user_model,
    login,
    logout,
    update_session_auth_hash,
)
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.paginator import Paginator
from django.db import transaction
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt, ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_http_methods, require_POST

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


CONTENT_DATASETS = {
    "homepage-hero": {
        "key": "homeHeroContent",
        "model": HomeHeroContent,
        "pk": "main",
        "fields": {
            "title": "title",
            "subtitle": "subtitle",
            "imageUrl": "image_url",
            "imageAlt": "image_alt",
        },
    },
    "associate-organizations": {
        "key": "associateOrganizations",
        "model": AssociateOrganization,
        "collection": True,
        "fields": {
            "id": "id",
            "name": "name",
            "sector": "sector",
            "description": "description",
            "shortName": "short_name",
            "logo": "logo",
        },
    },
    "bidhan-documents": {
        "key": "bidhanDocuments",
        "model": BidhanDocument,
        "collection": True,
        "fields": {
            "id": "id",
            "organizationId": "organization_id",
            "organizationName": "organization_name",
            "shortName": "short_name",
            "title": "title",
            "nepaliTitle": "nepali_title",
            "revision": "revision",
            "description": "description",
            "logoUrl": "logo_url",
            "pdfUrl": "pdf_url",
        },
    },
    "central-committee-members": {
        "key": "centralCommitteeMembers",
        "model": CentralCommitteeMember,
        "collection": True,
        "fields": {
            "id": "id",
            "priority": "priority",
            "name": "name",
            "position": "position",
            "organization": "organization",
            "initials": "initials",
            "photo": "photo",
            "bio": "bio",
        },
    },
    "constitution": {
        "key": "constitutionData",
        "model": ConstitutionContent,
        "pk": "main",
        "fields": {
            "eyebrow": "eyebrow",
            "title": "title",
            "nepaliTitle": "nepali_title",
            "description": "description",
            "revision": "revision",
            "publishedDate": "published_date",
            "language": "language",
            "documentType": "document_type",
            "pdfUrl": "pdf_url",
            "fileName": "file_name",
            "emptyState": "empty_state",
        },
    },
    "nepali-calendar": {
        "key": "nepaliCalendarData",
        "model": NepaliCalendarData,
        "pk": 2084,
        "fields": {
            "year": "year",
            "yearLabel": "year_label",
            "month": "month",
            "monthName": "month_name",
            "monthNameEnglish": "month_name_english",
            "daysInMonth": "days_in_month",
            "firstWeekday": "first_weekday",
            "gregorianRange": "gregorian_range",
            "weekdays": "weekdays",
        },
    },
    "events": {
        "key": "eventsData",
        "model": Event,
        "collection": True,
        "fields": {
            "id": "id",
            "title": "title",
            "category": "category",
            "status": "status",
            "dateTime": "date_time",
            "nepaliDay": "nepali_day",
            "nepaliDate": "nepali_date",
            "time": "time",
            "location": "location",
            "venue": "venue",
            "photo": "photo",
            "photoAlt": "photo_alt",
            "summary": "summary",
            "description": "description",
            "agenda": "agenda",
            "contact": "contact",
        },
    },
    "navigation-cards": {
        "key": "navPageCards",
        "admin_name": "Homepage feature cards",
        "model": NavigationCard,
        "collection": True,
        "fields": {
            "id": "id",
            "title": "title",
            "description": "description",
            "image": "image",
            "link": "link",
            "buttonLabel": "button_label",
        },
    },
    "history": {
        "key": "historyData",
        "admin_name": "Homepage timeline events",
        "model": HistoryEntry,
        "collection": True,
        "fields": {
            "id": "id",
            "yearBS": "year_bs",
            "yearAD": "year_ad",
            "title": "title",
            "description": "description",
            "imageSrc": "image_src",
        },
    },
    "history-section": {
        "key": "historySection",
        "admin_name": "Homepage timeline settings",
        "model": HistorySectionContent,
        "pk": "main",
        "fields": {
            "eyebrow": "eyebrow",
            "title": "title",
            "milestoneLabel": "milestone_label",
        },
    },
    "introduction": {
        "key": "introductionData",
        "model": IntroductionContent,
        "pk": "main",
        "fields": {
            "eyebrow": "eyebrow",
            "title": "title",
            "lead": "lead",
            "paragraphs": "paragraphs",
            "principles": "principles",
            "commitment": "commitment",
        },
    },
    "leadership-messages": {
        "key": "leadershipMessages",
        "model": LeadershipMessage,
        "collection": True,
        "fields": {
            "id": "id",
            "role": "role",
            "name": "name",
            "photo": "photo",
            "salutation": "salutation",
            "message": "message",
            "closing": "closing",
        },
    },
    "news": {
        "key": "newsItems",
        "model": NewsItem,
        "collection": True,
        "fields": {
            "id": "id",
            "category": "category",
            "title": "title",
            "date": "date",
            "excerpt": "excerpt",
            "link": "link",
            "image": "image",
        },
    },
    "past-victories": {
        "key": "pastVictoriesData",
        "model": PastVictoriesContent,
        "pk": "main",
        "fields": {
            "eyebrow": "eyebrow",
            "title": "title",
            "description": "description",
            "instruction": "instruction",
            "victories": "victories",
        },
    },
    "policy-research": {
        "key": "policyResearchData",
        "model": PolicyResearchContent,
        "pk": "main",
        "fields": {
            "eyebrow": "eyebrow",
            "title": "title",
            "description": "description",
            "sections": "sections",
        },
    },
    "political-campaigns": {
        "key": "politicalCampaignData",
        "model": PoliticalCampaignContent,
        "pk": "main",
        "fields": {
            "eyebrow": "eyebrow",
            "title": "title",
            "description": "description",
            "emptyState": "empty_state",
            "campaigns": "campaigns",
        },
    },
    "projects": {
        "key": "projectsData",
        "model": Project,
        "collection": True,
        "fields": {
            "id": "id",
            "code": "code",
            "title": "title",
            "category": "category",
            "status": "status",
            "timeframe": "timeframe",
            "location": "location",
            "photo": "photo",
            "photoAlt": "photo_alt",
            "summary": "summary",
            "description": "description",
            "objectives": "objectives",
            "activities": "activities",
            "outcome": "outcome",
        },
    },
    "vision": {
        "key": "visionData",
        "model": VisionItem,
        "collection": True,
        "fields": {
            "id": "id",
            "title": "title",
            "desc": "desc",
            "icon": "icon",
        },
    },
}

FRONTEND_PAGE_DATASETS = {
    "home": (
        "homepage-hero",
        "navigation-cards",
        "history",
        "history-section",
        "vision",
        "news",
    ),
    "events": ("nepali-calendar", "events"),
    "policy": ("policy-research", "constitution"),
}


def _serialize_content_item(item, fields):
    serialized = {}
    for output_name, model_field in fields.items():
        value = getattr(item, model_field)
        if output_name == "dateTime":
            value = timezone.localtime(
                value,
                timezone=timezone.get_fixed_timezone(345),
            ).isoformat()
        serialized[output_name] = value
    return serialized


def _content_dataset_data(dataset):
    configuration = CONTENT_DATASETS[dataset]
    model = configuration["model"]
    fields = configuration["fields"]
    if configuration.get("collection"):
        return [
            _serialize_content_item(item, fields)
            for item in model.objects.all()
        ]
    item = model.objects.get(pk=configuration["pk"])
    return _serialize_content_item(item, fields)


def website_content(request):
    if request.method != "GET":
        response = JsonResponse({"error": "Only GET requests are allowed."}, status=405)
        response["Allow"] = "GET"
        return response

    content = {}
    for dataset, configuration in CONTENT_DATASETS.items():
        try:
            content[configuration["key"]] = _content_dataset_data(dataset)
        except configuration["model"].DoesNotExist:
            return JsonResponse(
                {
                    "error": "A content dataset has not been configured.",
                    "dataset": configuration["key"],
                },
                status=503,
            )
    return JsonResponse(content)


def website_content_dataset(request, dataset):
    if request.method != "GET":
        response = JsonResponse({"error": "Only GET requests are allowed."}, status=405)
        response["Allow"] = "GET"
        return response
    if dataset not in CONTENT_DATASETS:
        return JsonResponse({"error": "Unknown content dataset."}, status=404)

    configuration = CONTENT_DATASETS[dataset]
    try:
        data = _content_dataset_data(dataset)
    except configuration["model"].DoesNotExist:
        return JsonResponse(
            {"error": "This content dataset has not been configured."},
            status=503,
        )
    return JsonResponse({configuration["key"]: data})


def frontend_page_content(request, page):
    if request.method != "GET":
        response = JsonResponse({"error": "Only GET requests are allowed."}, status=405)
        response["Allow"] = "GET"
        return response

    datasets = FRONTEND_PAGE_DATASETS.get(page)
    if datasets is None:
        return JsonResponse({"error": "Unknown frontend page."}, status=404)

    content = {}
    for dataset in datasets:
        configuration = CONTENT_DATASETS[dataset]
        try:
            content[configuration["key"]] = _content_dataset_data(dataset)
        except configuration["model"].DoesNotExist:
            return JsonResponse(
                {
                    "error": "A content dataset has not been configured.",
                    "dataset": configuration["key"],
                },
                status=503,
            )
    return JsonResponse(content)


def website_content_item(request, dataset, pk):
    if request.method != "GET":
        response = JsonResponse({"error": "Only GET requests are allowed."}, status=405)
        response["Allow"] = "GET"
        return response
    if dataset not in CONTENT_DATASETS:
        return JsonResponse({"error": "Unknown content dataset."}, status=404)

    configuration = CONTENT_DATASETS[dataset]
    if configuration.get("collection"):
        try:
            item = configuration["model"].objects.get(pk=pk)
        except configuration["model"].DoesNotExist:
            return JsonResponse({"error": "Content item not found."}, status=404)
        return JsonResponse(
            _serialize_content_item(item, configuration["fields"])
        )
    if str(configuration["pk"]) != pk:
        return JsonResponse({"error": "Content item not found."}, status=404)
    try:
        data = _content_dataset_data(dataset)
    except configuration["model"].DoesNotExist:
        return JsonResponse(
            {"error": "This content dataset has not been configured."},
            status=503,
        )
    return JsonResponse(data)


@require_GET
@ensure_csrf_cookie
def admin_csrf(request):
    return JsonResponse({"csrfToken": get_token(request)})


@require_POST
def admin_login(request):
    data = _read_json_object(request)
    if data is None or not _has_string_fields(data, ("username", "password")):
        return JsonResponse({"error": "Username and password are required."}, status=400)

    user = authenticate(
        request,
        username=data["username"],
        password=data["password"],
    )
    if user is None or not user.is_active or not user.is_staff:
        return JsonResponse({"error": "Invalid username or password."}, status=400)

    login(request, user)
    return JsonResponse(
        {
            "user": {"username": user.get_username()},
            "csrfToken": get_token(request),
        }
    )


def _admin_user_error(request):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Please sign in to continue."}, status=401)
    if not request.user.is_active or not request.user.is_staff:
        return JsonResponse({"error": "Staff access is required."}, status=403)
    return None


@require_GET
def admin_session(request):
    error = _admin_user_error(request)
    if error:
        return error
    return JsonResponse({"user": {"username": request.user.get_username()}})


@require_POST
def admin_logout(request):
    error = _admin_user_error(request)
    if error:
        return error
    logout(request)
    return JsonResponse({"message": "Logged out.", "csrfToken": get_token(request)})


def admin_users(request):
    error = _admin_user_error(request)
    if error:
        return error

    user_model = get_user_model()
    add_permission = (
        f"{user_model._meta.app_label}.add_{user_model._meta.model_name}"
    )
    if request.method == "GET":
        return JsonResponse({"canAdd": request.user.has_perm(add_permission)})
    if request.method != "POST":
        response = JsonResponse({"error": "Method not allowed."}, status=405)
        response["Allow"] = "GET, POST"
        return response
    if not request.user.has_perm(add_permission):
        return JsonResponse(
            {"error": "You do not have permission to add users."},
            status=403,
        )

    data = _read_json_object(request)
    if data is None:
        return JsonResponse({"error": "A JSON object is required."}, status=400)
    if set(data) - {"username", "email", "password"}:
        return JsonResponse({"error": "Unknown user fields were submitted."}, status=400)
    if not _has_string_fields(data, ("username", "email", "password")):
        return JsonResponse({"error": "Username, email, and password must be strings."}, status=400)
    if not data["username"].strip() or not data["password"]:
        return JsonResponse({"error": "Username and password are required."}, status=400)

    user = user_model(
        username=data["username"].strip(),
        email=data["email"].strip(),
        is_staff=True,
    )
    try:
        user.full_clean(exclude=["password"])
        validate_password(data["password"], user)
    except ValidationError as validation_error:
        if hasattr(validation_error, "message_dict"):
            return _validation_response(validation_error)
        return JsonResponse(
            {
                "error": "The password does not meet the security requirements.",
                "fields": {"password": validation_error.messages},
            },
            status=400,
        )

    user.set_password(data["password"])
    user.save()
    return JsonResponse(
        {"user": {"id": user.pk, "username": user.get_username()}},
        status=201,
    )


@require_POST
def admin_change_password(request):
    error = _admin_user_error(request)
    if error:
        return error

    data = _read_json_object(request)
    if data is None:
        return JsonResponse({"error": "A JSON object is required."}, status=400)
    if set(data) != {"currentPassword", "newPassword"}:
        return JsonResponse(
            {"error": "Current and new passwords are required."},
            status=400,
        )
    if not _has_string_fields(data, ("currentPassword", "newPassword")):
        return JsonResponse({"error": "Passwords must be strings."}, status=400)
    if not request.user.check_password(data["currentPassword"]):
        return JsonResponse({"error": "The current password is incorrect."}, status=400)

    try:
        validate_password(data["newPassword"], request.user)
    except ValidationError as validation_error:
        return JsonResponse(
            {
                "error": "The new password does not meet the security requirements.",
                "fields": {"newPassword": validation_error.messages},
            },
            status=400,
        )

    request.user.set_password(data["newPassword"])
    request.user.save(update_fields=["password"])
    update_session_auth_hash(request, request.user)
    return JsonResponse({"message": "Password changed successfully."})


@require_GET
def admin_submissions(request):
    error = _admin_user_error(request)
    if error:
        return error

    can_view_contacts = request.user.has_perm("situc.view_contactmessage")
    can_view_memberships = request.user.has_perm("situc.view_membershipapplication")

    contact_messages = []
    if can_view_contacts:
        contact_messages = [
            {
                "id": item.pk,
                "name": item.name,
                "email": item.email,
                "subject": item.subject,
                "message": item.message,
                "created_at": item.created_at.isoformat(),
            }
            for item in ContactMessage.objects.all()[:50]
        ]

    membership_applications = []
    if can_view_memberships:
        membership_applications = [
            {
                "id": item.pk,
                "full_name": item.full_name,
                "email": item.email,
                "phone": item.phone,
                "organization": item.organization,
                "membership_type": item.membership_type,
                "message": item.message,
                "created_at": item.created_at.isoformat(),
            }
            for item in MembershipApplication.objects.all()[:50]
        ]

    return JsonResponse(
        {
            "permissions": {
                "contact_messages": can_view_contacts,
                "membership_applications": can_view_memberships,
            },
            "counts": {
                "contact_messages": ContactMessage.objects.count()
                if can_view_contacts
                else 0,
                "membership_applications": MembershipApplication.objects.count()
                if can_view_memberships
                else 0,
            },
            "contact_messages": contact_messages,
            "membership_applications": membership_applications,
        }
    )


def _submission_configuration(submission_type):
    configurations = {
        "contact-messages": {
            "model": ContactMessage,
            "permission": "situc.view_contactmessage",
            "delete_permission": "situc.delete_contactmessage",
            "fields": ("name", "email", "subject", "message"),
        },
        "membership-applications": {
            "model": MembershipApplication,
            "permission": "situc.view_membershipapplication",
            "delete_permission": "situc.delete_membershipapplication",
            "fields": (
                "full_name",
                "email",
                "phone",
                "organization",
                "membership_type",
                "message",
            ),
        },
    }
    return configurations.get(submission_type)


def _submission_data(item, fields):
    data = {"id": item.pk}
    for field in fields:
        data[field] = getattr(item, field)
    data["created_at"] = item.created_at.isoformat()
    return data


@require_GET
def admin_submission_list(request, submission_type):
    error = _admin_user_error(request)
    if error:
        return error

    configuration = _submission_configuration(submission_type)
    if configuration is None:
        return JsonResponse({"error": "Submission type not found."}, status=404)
    if not request.user.has_perm(configuration["permission"]):
        return JsonResponse(
            {"error": "You do not have permission to view these submissions."},
            status=403,
        )

    try:
        page_number = int(request.GET.get("page", "1"))
    except ValueError:
        return JsonResponse({"error": "Page must be a positive integer."}, status=400)
    if page_number < 1:
        return JsonResponse({"error": "Page must be a positive integer."}, status=400)

    paginator = Paginator(configuration["model"].objects.all(), 25)
    if page_number > paginator.num_pages:
        return JsonResponse({"error": "Submission page not found."}, status=404)
    page = paginator.page(page_number)
    return JsonResponse(
        {
            "items": [
                _submission_data(item, configuration["fields"])
                for item in page.object_list
            ],
            "count": paginator.count,
            "page": page.number,
            "page_size": paginator.per_page,
            "total_pages": paginator.num_pages,
            "can_delete": request.user.has_perm(configuration["delete_permission"]),
        }
    )


@require_http_methods(["GET", "DELETE"])
def admin_submission_detail(request, submission_type, pk):
    error = _admin_user_error(request)
    if error:
        return error

    configuration = _submission_configuration(submission_type)
    if configuration is None:
        return JsonResponse({"error": "Submission type not found."}, status=404)
    permission = (
        configuration["permission"]
        if request.method == "GET"
        else configuration["delete_permission"]
    )
    if not request.user.has_perm(permission):
        return JsonResponse(
            {"error": "You do not have permission to manage this submission."},
            status=403,
        )

    try:
        item = configuration["model"].objects.get(pk=pk)
    except configuration["model"].DoesNotExist:
        return JsonResponse({"error": "Submission not found."}, status=404)
    if request.method == "DELETE":
        item.delete()
        return JsonResponse({"message": "Submission deleted."})
    return JsonResponse(
        {
            "item": _submission_data(item, configuration["fields"]),
            "can_delete": request.user.has_perm(configuration["delete_permission"]),
        }
    )


def _admin_content_metadata(dataset):
    configuration = CONTENT_DATASETS[dataset]
    model = configuration["model"]
    fields = []
    for output_name, model_field in configuration["fields"].items():
        field = next(
            item
            for item in model._meta.concrete_fields
            if item.name == model_field or item.attname == model_field
        )
        field_type = field.get_internal_type()
        if field_type == "JSONField":
            input_type = "json"
        elif field_type == "DateTimeField":
            input_type = "datetime"
        elif field_type in {
            "AutoField",
            "BigAutoField",
            "IntegerField",
            "PositiveIntegerField",
            "PositiveSmallIntegerField",
            "SmallIntegerField",
        }:
            input_type = "number"
        elif field_type == "BooleanField":
            input_type = "boolean"
        else:
            input_type = "text"
        field_name = output_name.lower()
        if "pdf" in field_name:
            upload_type = "pdf"
        elif (
            any(keyword in field_name for keyword in ("image", "photo", "logo"))
            and not field_name.endswith("alt")
        ):
            upload_type = "image"
        else:
            upload_type = None
        fields.append(
            {
                "name": output_name,
                "label": str(field.verbose_name).capitalize(),
                "type": input_type,
                "required": (
                    not field.blank
                    and not field.null
                    and not field.has_default()
                    and not field.primary_key
                ),
                "primaryKey": field.primary_key,
                "uploadable": upload_type is not None,
                "uploadType": upload_type,
                "choices": [
                    {"value": value, "label": str(label)}
                    for value, label in (field.choices or [])
                ],
            }
        )
    return {
        "slug": dataset,
        "name": configuration.get("admin_name", configuration["key"]),
        "collection": configuration.get("collection", False),
        "recordId": configuration.get("pk"),
        "fields": fields,
    }


def _admin_content_permissions(user, dataset):
    model = CONTENT_DATASETS[dataset]["model"]
    app_label = model._meta.app_label
    model_name = model._meta.model_name
    return {
        "view": user.has_perm(f"{app_label}.view_{model_name}"),
        "add": user.has_perm(f"{app_label}.add_{model_name}"),
        "change": user.has_perm(f"{app_label}.change_{model_name}"),
        "delete": user.has_perm(f"{app_label}.delete_{model_name}"),
    }


@require_GET
def admin_content_index(request):
    error = _admin_user_error(request)
    if error:
        return error

    datasets = []
    for dataset, configuration in CONTENT_DATASETS.items():
        model = configuration["model"]
        item = _admin_content_metadata(dataset)
        item["permissions"] = _admin_content_permissions(request.user, dataset)
        item["records"] = []
        if item["permissions"]["view"]:
            try:
                data = _content_dataset_data(dataset)
            except model.DoesNotExist:
                data = [] if configuration.get("collection") else {}
            item["records"] = data if isinstance(data, list) else [data]
        datasets.append(item)
    return JsonResponse(
        {
            "datasets": datasets,
            "canUpload": request.user.has_perm("situc.add_uploadedasset"),
        }
    )


def _content_item_from_payload(dataset, data, *, importing=False):
    configuration = CONTENT_DATASETS[dataset]
    model = configuration["model"]
    if not isinstance(data, dict):
        return None, {"error": "Each content item must be a JSON object."}

    mapped_fields = configuration["fields"]
    unknown_fields = sorted(set(data) - set(mapped_fields))
    if unknown_fields:
        return None, {"error": "Unknown fields were submitted.", "fields": unknown_fields}

    primary_key_fields = [
        output_name
        for output_name, model_field in mapped_fields.items()
        if next(
            item
            for item in model._meta.concrete_fields
            if item.name == model_field or item.attname == model_field
        ).primary_key
    ]
    for primary_key in primary_key_fields:
        if data.get(primary_key) in (None, ""):
            return None, {
                "error": "Please correct the submitted information.",
                "fields": {primary_key: ["This field is required."]},
            }
        if (
            not configuration.get("collection")
            and primary_key in data
            and data[primary_key] != configuration.get("pk")
        ):
            return None, {"error": "A single-record dataset cannot change its record ID."}

    values = {mapped_fields[key]: value for key, value in data.items()}
    instance = model(**values)
    try:
        instance.full_clean(validate_unique=not importing)
    except ValidationError as error:
        if hasattr(error, "message_dict"):
            return None, {
                "error": "Please correct the submitted information.",
                "fields": error.message_dict,
            }
        return None, {"error": "Please correct the submitted information.", "fields": error.messages}
    return instance, None


def _content_permission_error(request, dataset, action):
    model = CONTENT_DATASETS[dataset]["model"]
    permission = f"{model._meta.app_label}.{action}_{model._meta.model_name}"
    if not request.user.has_perm(permission):
        return JsonResponse({"error": "You do not have permission to manage this content."}, status=403)
    return None


def admin_content_dataset(request, dataset):
    error = _admin_user_error(request)
    if error:
        return error
    if dataset not in CONTENT_DATASETS:
        return JsonResponse({"error": "Unknown content dataset."}, status=404)
    configuration = CONTENT_DATASETS[dataset]
    model = configuration["model"]

    if request.method == "GET":
        error = _content_permission_error(request, dataset, "view")
        if error:
            return error
        try:
            records = _content_dataset_data(dataset)
        except model.DoesNotExist:
            records = [] if configuration.get("collection") else {}
        return JsonResponse(
            {
                **_admin_content_metadata(dataset),
                "permissions": _admin_content_permissions(request.user, dataset),
                "canUpload": request.user.has_perm("situc.add_uploadedasset"),
                "records": records if isinstance(records, list) else [records],
            }
        )

    if request.method == "POST":
        if not configuration.get("collection"):
            return JsonResponse(
                {"error": "Use PUT to update this single content record."},
                status=405,
            )
        error = _content_permission_error(request, dataset, "add")
        if error:
            return error
        data = _read_json_object(request)
        if data is None:
            return JsonResponse({"error": "A JSON object is required."}, status=400)
        instance, validation_error = _content_item_from_payload(dataset, data)
        if validation_error:
            return JsonResponse(validation_error, status=400)
        instance.save()
        return JsonResponse(
            _serialize_content_item(instance, configuration["fields"]),
            status=201,
        )

    if request.method == "PUT":
        error = _content_permission_error(request, dataset, "change")
        if error:
            return error
        data = _read_json_object(request)
        if data is None:
            return JsonResponse({"error": "A JSON object is required."}, status=400)
        if configuration.get("collection"):
            primary_key_fields = [
                output_name
                for output_name, model_field in configuration["fields"].items()
                if next(
                    item
                    for item in model._meta.concrete_fields
                    if item.name == model_field or item.attname == model_field
                ).primary_key
            ]
            if any(field in data for field in primary_key_fields):
                return JsonResponse({"error": "The record ID cannot be changed."}, status=400)
            try:
                instance = model.objects.get(pk=request.GET.get("id"))
            except model.DoesNotExist:
                return JsonResponse({"error": "Content item not found."}, status=404)
            for key, value in data.items():
                if key not in configuration["fields"]:
                    return JsonResponse({"error": "Unknown content field.", "field": key}, status=400)
                setattr(instance, configuration["fields"][key], value)
        else:
            primary_key_fields = [
                output_name
                for output_name, model_field in configuration["fields"].items()
                if next(
                    item
                    for item in model._meta.concrete_fields
                    if item.name == model_field or item.attname == model_field
                ).primary_key
            ]
            if any(
                field in data and data[field] != configuration["pk"]
                for field in primary_key_fields
            ):
                return JsonResponse(
                    {"error": "A single-record dataset cannot change its record ID."},
                    status=400,
                )
            try:
                instance = model.objects.get(pk=configuration["pk"])
            except model.DoesNotExist:
                instance = model(pk=configuration["pk"])
            for key, value in data.items():
                if key not in configuration["fields"]:
                    return JsonResponse({"error": "Unknown content field.", "field": key}, status=400)
                setattr(instance, configuration["fields"][key], value)
        try:
            instance.full_clean()
        except ValidationError as validation_error:
            if hasattr(validation_error, "message_dict"):
                return JsonResponse(
                    {
                        "error": "Please correct the submitted information.",
                        "fields": validation_error.message_dict,
                    },
                    status=400,
                )
            return JsonResponse(
                {"error": "Please correct the submitted information.", "fields": validation_error.messages},
                status=400,
            )
        instance.save()
        return JsonResponse(_serialize_content_item(instance, configuration["fields"]))

    if request.method == "DELETE":
        if not configuration.get("collection"):
            return JsonResponse({"error": "Single content records cannot be deleted."}, status=405)
        error = _content_permission_error(request, dataset, "delete")
        if error:
            return error
        try:
            instance = model.objects.get(pk=request.GET.get("id"))
        except model.DoesNotExist:
            return JsonResponse({"error": "Content item not found."}, status=404)
        instance.delete()
        return JsonResponse({"message": "Content item deleted."})

    response = JsonResponse({"error": "Method not allowed."}, status=405)
    response["Allow"] = "GET, POST, PUT, DELETE"
    return response


@require_POST
def admin_content_import(request, dataset):
    error = _admin_user_error(request)
    if error:
        return error
    if dataset not in CONTENT_DATASETS:
        return JsonResponse({"error": "Unknown content dataset."}, status=404)
    configuration = CONTENT_DATASETS[dataset]
    model = configuration["model"]
    data = _read_json_object(request)
    if data is None:
        return JsonResponse({"error": "A JSON object is required."}, status=400)
    payload = data.get("data")
    if configuration.get("collection"):
        if not isinstance(payload, list):
            return JsonResponse({"error": "The data field must be an array."}, status=400)
        for action in ("add", "change", "delete"):
            error = _content_permission_error(request, dataset, action)
            if error:
                return error
        instances = []
        seen_ids = set()
        for index, record in enumerate(payload):
            instance, validation_error = _content_item_from_payload(
                dataset, record, importing=True
            )
            if validation_error:
                return JsonResponse(
                    {"error": "Import validation failed.", "index": index, **validation_error},
                    status=400,
                )
            if instance.pk in seen_ids:
                return JsonResponse(
                    {"error": "Import contains duplicate record IDs.", "index": index},
                    status=400,
                )
            seen_ids.add(instance.pk)
            instances.append(instance)
        with transaction.atomic():
            for instance in instances:
                instance.save()
            model.objects.exclude(pk__in=seen_ids).delete()
        return JsonResponse({"imported": len(instances), "replaced": True})

    error = _content_permission_error(request, dataset, "change")
    if error:
        return error
    if not isinstance(payload, dict):
        return JsonResponse({"error": "The data field must be an object."}, status=400)
    if "id" in payload:
        return JsonResponse({"error": "Single-record imports cannot change the record ID."}, status=400)
    instance, validation_error = _content_item_from_payload(
        dataset, payload, importing=True
    )
    if validation_error:
        return JsonResponse(validation_error, status=400)
    instance.pk = configuration["pk"]
    with transaction.atomic():
        instance.save()
    return JsonResponse({"imported": 1, "replaced": False})


@require_POST
def admin_upload_asset(request):
    error = _admin_user_error(request)
    if error:
        return error
    if not request.user.has_perm("situc.add_uploadedasset"):
        return JsonResponse({"error": "You do not have permission to upload files."}, status=403)
    uploaded_file = request.FILES.get("file")
    if uploaded_file is None:
        return JsonResponse({"error": "A file is required."}, status=400)
    if uploaded_file.size > 10 * 1024 * 1024:
        return JsonResponse({"error": "Files must be 10 MB or smaller."}, status=400)

    filename = Path(uploaded_file.name).name
    extension = Path(filename).suffix.lower()
    allowed = {
        ".png": ("image/png", b"\x89PNG\r\n\x1a\n"),
        ".jpg": ("image/jpeg", b"\xff\xd8\xff"),
        ".jpeg": ("image/jpeg", b"\xff\xd8\xff"),
        ".webp": ("image/webp", b"RIFF"),
        ".pdf": ("application/pdf", b"%PDF-"),
    }
    expected = allowed.get(extension)
    header = uploaded_file.read(12)
    valid_signature = (
        expected is not None
        and header.startswith(expected[1])
        and (extension not in {".webp"} or header[8:12] == b"WEBP")
    )
    if expected is None or uploaded_file.content_type != expected[0] or not valid_signature:
        return JsonResponse(
            {"error": "Upload a valid PNG, JPEG, WebP image, or PDF file."},
            status=400,
        )
    uploaded_file.seek(0)
    asset = UploadedAsset(
        file=uploaded_file,
        original_name=filename[:255],
        content_type=expected[0],
        uploaded_by=request.user,
    )
    asset.save()
    return JsonResponse(
        {
            "id": asset.pk,
            "name": asset.original_name,
            "url": asset.file.url,
            "contentType": asset.content_type,
            "uploadedAt": asset.uploaded_at.isoformat(),
        },
        status=201,
    )


def _read_json_object(request):
    try:
        data = json.loads(request.body)
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None
    return data if isinstance(data, dict) else None


def _validation_response(error):
    return JsonResponse(
        {"error": "Please correct the submitted information.", "fields": error.message_dict},
        status=400,
    )


def _has_string_fields(data, fields):
    return all(isinstance(data.get(field, ""), str) for field in fields)


@csrf_exempt
def contact_messages(request):
    if request.method != "POST":
        response = JsonResponse({"error": "Only POST requests are allowed."}, status=405)
        response["Allow"] = "POST"
        return response

    data = _read_json_object(request)
    if data is None:
        return JsonResponse({"error": "A JSON object is required."}, status=400)
    if not _has_string_fields(data, ("name", "email", "subject", "message")):
        return JsonResponse({"error": "All submitted fields must be strings."}, status=400)

    message = ContactMessage(
        name=data.get("name", ""),
        email=data.get("email", ""),
        subject=data.get("subject", ""),
        message=data.get("message", ""),
    )
    try:
        message.full_clean()
    except ValidationError as error:
        return _validation_response(error)
    message.save()
    return JsonResponse({"message": "Contact message received."}, status=201)


@csrf_exempt
def membership_applications(request):
    if request.method != "POST":
        response = JsonResponse({"error": "Only POST requests are allowed."}, status=405)
        response["Allow"] = "POST"
        return response

    data = _read_json_object(request)
    if data is None:
        return JsonResponse({"error": "A JSON object is required."}, status=400)
    if not _has_string_fields(
        data,
        ("full_name", "email", "phone", "organization", "membership_type", "message"),
    ):
        return JsonResponse({"error": "All submitted fields must be strings."}, status=400)

    application = MembershipApplication(
        full_name=data.get("full_name", ""),
        email=data.get("email", ""),
        phone=data.get("phone", ""),
        organization=data.get("organization", ""),
        membership_type=data.get("membership_type", ""),
        message=data.get("message", ""),
    )
    try:
        application.full_clean()
    except ValidationError as error:
        return _validation_response(error)
    application.save()
    return JsonResponse({"message": "Membership application received."}, status=201)
