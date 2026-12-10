from django.contrib import admin

from .models import (
    AssociateOrganization,
    BidhanDocument,
    CentralCommitteeMember,
    ConstitutionContent,
    ContactMessage,
    Event,
    HistoryEntry,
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


admin.site.site_header = "SITUC Administration"
admin.site.site_title = "SITUC Admin"
admin.site.index_title = "Manage SITUC submissions"


@admin.register(AssociateOrganization)
class AssociateOrganizationAdmin(admin.ModelAdmin):
    list_display = ("id", "short_name", "name", "sector")
    list_filter = ("sector",)
    search_fields = ("id", "short_name", "name", "sector")


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "subject", "created_at")
    search_fields = ("name", "email", "subject")
    date_hierarchy = "created_at"
    readonly_fields = ("created_at",)


@admin.register(MembershipApplication)
class MembershipApplicationAdmin(admin.ModelAdmin):
    list_display = ("full_name", "email", "phone", "membership_type", "created_at")
    list_filter = ("membership_type",)
    search_fields = ("full_name", "email", "phone", "organization")
    date_hierarchy = "created_at"
    readonly_fields = ("created_at",)


admin.site.register(
    [
        BidhanDocument,
        CentralCommitteeMember,
        ConstitutionContent,
        Event,
        HistoryEntry,
        HomeHeroContent,
        IntroductionContent,
        LeadershipMessage,
        NavigationCard,
        NepaliCalendarData,
        NewsItem,
        PastVictoriesContent,
        PolicyResearchContent,
        PoliticalCampaignContent,
        Project,
        UploadedAsset,
        VisionItem,
    ]
)
