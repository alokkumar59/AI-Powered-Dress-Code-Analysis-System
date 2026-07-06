from django.urls import path

from .views import (
    home,
    analyze_outfit,
    get_summary,
    login,
    all_persons_data,
    export_report,
    register_face
)

urlpatterns = [

    # =========================
    # HOME
    # =========================
    path(
        "",
        home,
        name="home"
    ),

    # =========================
    # AUTH
    # =========================
    path(
        "login/",
        login,
        name="login"
    ),
    
     # =========================
    # EMPLOYEE / FACE REGISTER
    # =========================
    path(
        "register-face/",
        register_face,
        name="register_face"
    ),

    # =========================
    # AI ANALYSIS
    # =========================
    path(
        "analyze/",
        analyze_outfit,
        name="analyze_outfit"
    ),

    # =========================
    # DASHBOARD
    # =========================
    path(
        "administrator/summary/",
        get_summary,
        name="dashboard_summary"
    ),

    path(
        "administrator/allpersons/",
        all_persons_data,
        name="all_persons"
    ),

    # =========================
    # EXPORT
    # =========================
    path(
        "export-report/",
        export_report,
        name="export_report"
    ),
]