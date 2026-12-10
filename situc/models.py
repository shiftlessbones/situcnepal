from django.conf import settings
from django.db import models


class UploadedAsset(models.Model):
    file = models.FileField(upload_to="uploads/%Y/%m/")
    original_name = models.CharField(max_length=255)
    content_type = models.CharField(max_length=100)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="situc_uploaded_assets",
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-uploaded_at"]

    def __str__(self):
        return self.original_name


class AssociateOrganization(models.Model):
    id = models.CharField(max_length=50, primary_key=True)
    name = models.CharField(max_length=200)
    sector = models.CharField(max_length=100)
    description = models.TextField()
    short_name = models.CharField(max_length=50)
    logo = models.CharField(max_length=255)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class BidhanDocument(models.Model):
    id = models.CharField(max_length=100, primary_key=True)
    organization = models.ForeignKey(
        AssociateOrganization,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="bidhan_documents",
    )
    organization_name = models.CharField(max_length=200)
    short_name = models.CharField(max_length=50)
    title = models.CharField(max_length=255)
    nepali_title = models.CharField(max_length=255)
    revision = models.CharField(max_length=100)
    description = models.TextField()
    logo_url = models.CharField(max_length=255)
    pdf_url = models.CharField(max_length=255)

    class Meta:
        ordering = ["title"]

    def __str__(self):
        return self.title


class CentralCommitteeMember(models.Model):
    id = models.PositiveIntegerField(primary_key=True)
    priority = models.PositiveSmallIntegerField()
    name = models.CharField(max_length=200)
    position = models.CharField(max_length=150)
    organization = models.CharField(max_length=200)
    initials = models.CharField(max_length=20)
    photo = models.CharField(max_length=255, blank=True, null=True)
    bio = models.TextField()

    class Meta:
        ordering = ["priority", "name"]

    def __str__(self):
        return self.name


class SingletonContent(models.Model):
    id = models.CharField(max_length=50, primary_key=True, default="main", editable=False)

    class Meta:
        abstract = True


class HomeHeroContent(SingletonContent):
    title = models.CharField(max_length=100)
    subtitle = models.CharField(max_length=255)
    image_url = models.CharField(max_length=500, blank=True)
    image_alt = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return "Homepage hero"


class ConstitutionContent(SingletonContent):
    eyebrow = models.CharField(max_length=150)
    title = models.CharField(max_length=255)
    nepali_title = models.CharField(max_length=255)
    description = models.TextField()
    revision = models.CharField(max_length=100)
    published_date = models.CharField(max_length=50)
    language = models.CharField(max_length=50)
    document_type = models.CharField(max_length=50)
    pdf_url = models.CharField(max_length=255)
    file_name = models.CharField(max_length=255)
    empty_state = models.JSONField(default=dict)

    def __str__(self):
        return self.title


class NepaliCalendarData(models.Model):
    year = models.PositiveSmallIntegerField(primary_key=True)
    year_label = models.CharField(max_length=50)
    month = models.PositiveSmallIntegerField()
    month_name = models.CharField(max_length=100)
    month_name_english = models.CharField(max_length=100)
    days_in_month = models.PositiveSmallIntegerField()
    first_weekday = models.PositiveSmallIntegerField()
    gregorian_range = models.CharField(max_length=100)
    weekdays = models.JSONField(default=list)

    def __str__(self):
        return f"{self.month_name} {self.year}"


class Event(models.Model):
    id = models.CharField(max_length=100, primary_key=True)
    title = models.CharField(max_length=255)
    category = models.CharField(max_length=100)
    status = models.CharField(max_length=100)
    date_time = models.DateTimeField()
    nepali_day = models.PositiveSmallIntegerField()
    nepali_date = models.CharField(max_length=100)
    time = models.CharField(max_length=100)
    location = models.CharField(max_length=200)
    venue = models.CharField(max_length=200)
    photo = models.CharField(max_length=255, blank=True, null=True)
    photo_alt = models.CharField(max_length=255)
    summary = models.TextField()
    description = models.TextField()
    agenda = models.JSONField(default=list)
    contact = models.EmailField()

    class Meta:
        ordering = ["date_time"]

    def __str__(self):
        return self.title


class NavigationCard(models.Model):
    id = models.PositiveSmallIntegerField(primary_key=True)
    title = models.CharField(max_length=200)
    description = models.TextField()
    image = models.CharField(max_length=255)
    link = models.CharField(max_length=255)
    button_label = models.CharField(max_length=100, default="Find Out More")

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return self.title


class HistoryEntry(models.Model):
    id = models.PositiveSmallIntegerField(primary_key=True)
    year_bs = models.CharField(max_length=50)
    year_ad = models.CharField(max_length=50)
    title = models.CharField(max_length=255)
    description = models.TextField()
    image_src = models.CharField(max_length=255)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return self.title


class HistorySectionContent(SingletonContent):
    eyebrow = models.CharField(max_length=150)
    title = models.CharField(max_length=255)
    milestone_label = models.CharField(max_length=100)

    def __str__(self):
        return self.title


class IntroductionContent(SingletonContent):
    eyebrow = models.CharField(max_length=150)
    title = models.CharField(max_length=255)
    lead = models.TextField()
    paragraphs = models.JSONField(default=list)
    principles = models.JSONField(default=list)
    commitment = models.JSONField(default=dict)

    def __str__(self):
        return self.title


class LeadershipMessage(models.Model):
    id = models.CharField(max_length=100, primary_key=True)
    position = models.PositiveSmallIntegerField(default=0)
    role = models.CharField(max_length=100)
    name = models.CharField(max_length=200)
    photo = models.CharField(max_length=255, blank=True, null=True)
    salutation = models.CharField(max_length=255)
    message = models.JSONField(default=list)
    closing = models.CharField(max_length=255)

    class Meta:
        ordering = ["position", "id"]

    def __str__(self):
        return f"{self.role}: {self.name}"


class NewsItem(models.Model):
    id = models.PositiveSmallIntegerField(primary_key=True)
    category = models.CharField(max_length=100)
    title = models.CharField(max_length=255)
    date = models.CharField(max_length=50)
    excerpt = models.TextField()
    link = models.CharField(max_length=255)
    image = models.CharField(max_length=255)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return self.title


class PastVictoriesContent(SingletonContent):
    eyebrow = models.CharField(max_length=150)
    title = models.CharField(max_length=255)
    description = models.TextField()
    instruction = models.CharField(max_length=255)
    victories = models.JSONField(default=list)

    def __str__(self):
        return self.title


class PolicyResearchContent(SingletonContent):
    eyebrow = models.CharField(max_length=150)
    title = models.CharField(max_length=255)
    description = models.TextField()
    sections = models.JSONField(default=list)

    def __str__(self):
        return self.title


class PoliticalCampaignContent(SingletonContent):
    eyebrow = models.CharField(max_length=150)
    title = models.CharField(max_length=255)
    description = models.TextField()
    empty_state = models.JSONField(default=dict)
    campaigns = models.JSONField(default=list)

    def __str__(self):
        return self.title


class Project(models.Model):
    id = models.CharField(max_length=100, primary_key=True)
    position = models.PositiveSmallIntegerField(default=0)
    code = models.CharField(max_length=50)
    title = models.CharField(max_length=255)
    category = models.CharField(max_length=150)
    status = models.CharField(max_length=100)
    timeframe = models.CharField(max_length=100)
    location = models.CharField(max_length=200)
    photo = models.CharField(max_length=255, blank=True, null=True)
    photo_alt = models.CharField(max_length=255)
    summary = models.TextField()
    description = models.TextField()
    objectives = models.JSONField(default=list)
    activities = models.JSONField(default=list)
    outcome = models.TextField()

    class Meta:
        ordering = ["position", "id"]

    def __str__(self):
        return self.title


class VisionItem(models.Model):
    id = models.PositiveSmallIntegerField(primary_key=True)
    title = models.CharField(max_length=200)
    desc = models.TextField()
    icon = models.CharField(max_length=100)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return self.title


class ContactMessage(models.Model):
    name = models.CharField(max_length=150)
    email = models.EmailField()
    subject = models.CharField(max_length=200)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.subject} - {self.name}"


class MembershipApplication(models.Model):
    class MembershipType(models.TextChoices):
        INDIVIDUAL_WORKER = "Individual Worker", "Individual Worker"
        ASSOCIATE_TRADE_UNION = "Associate Trade Union", "Associate Trade Union"
        YOUTH_WING = "Youth Wing", "Youth Wing"

    full_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=30)
    organization = models.CharField(max_length=200, blank=True)
    membership_type = models.CharField(
        max_length=30,
        choices=MembershipType.choices,
        default=MembershipType.INDIVIDUAL_WORKER,
    )
    message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.full_name} - {self.membership_type}"
