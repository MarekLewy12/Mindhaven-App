from typing import Dict, Optional, Tuple

from django.core.exceptions import ValidationError

from analytics.models import ActivityType
from analytics.services import log_user_activity
from analytics.utils import get_user_path_code
from gamification.services import process_activity
from tools.models import AIMemoryFragment

MAX_SUMMARY_LENGTH = 280

MANUAL_SUCCESS_ACTION: Tuple[str, ActivityType] = (
    'SUCCESS_VAULT_MANUAL_ADDED',
    ActivityType.SUCCESS_VAULT_MANUAL_ADDED,
)
AUTO_SUCCESS_ACTION: Tuple[str, ActivityType] = (
    'SUCCESS_VAULT_ACHIEVEMENT_RECORDED',
    ActivityType.SUCCESS_VAULT_ACHIEVEMENT_RECORDED,
)


def _validate_summary(summary: str) -> None:
    """Sprawdza, czy podsumowanie istnieje i mieści się w limicie"""
    if not summary or not summary.strip():
        raise ValidationError('Pole summary nie może być puste.')
    if len(summary) > MAX_SUMMARY_LENGTH:
        raise ValidationError('Pole summary może mieć maksymalnie 280 znaków.')


def _reward_and_log(user, fragment, action_type: str, activity_type: str) -> int:
    xp_result = process_activity(user=user, action_type=action_type, instance=fragment)
    xp_awarded = xp_result.get('xp_awarded', 0) if isinstance(xp_result, dict) else 0
    log_user_activity(
        user=user,
        activity_type=activity_type,
        activity_data={
            'fragment_id': fragment.id,
            'memory_type': fragment.memory_type,
            'source_tool': fragment.source_tool,
            'path_code': fragment.path_code,
        },
        xp_earned=xp_awarded,
    )
    return xp_awarded


def _create_fragment(
    *,
    user,
    summary: str,
    source_tool: str,
    memory_type: str,
    path_code: Optional[str],
    payload: Optional[Dict],
    is_favorite: bool,
) -> AIMemoryFragment:
    """Tworzy i zwraca fragment pamięci Sejfu Sukcesów."""
    resolved_path = path_code or get_user_path_code(user)
    return AIMemoryFragment.objects.create(
        user=user,
        path_code=resolved_path,
        memory_type=memory_type,
        source_tool=source_tool,
        summary=summary,
        payload=payload,
        is_pinned=is_favorite,
    )


def _success_activity_for_source(source_tool: str) -> Tuple[str, ActivityType]:
    """Mapuje źródło na parę (kod aktywności, ActivityType)."""
    if source_tool == 'MANUAL':
        return 'SUCCESS_VAULT_MANUAL_ADDED', ActivityType.SUCCESS_VAULT_MANUAL_ADDED
    return 'SUCCESS_VAULT_ACHIEVEMENT_RECORDED', ActivityType.SUCCESS_VAULT_ACHIEVEMENT_RECORDED


def record_success(
    user,
    summary: str,
    *,
    source_tool: str = 'MANUAL',
    path_code: Optional[str] = None,
    payload: Optional[Dict] = None,
    is_favorite: bool = False,
    log_activity: bool = True,
) -> Tuple[AIMemoryFragment, int]:
    """Zapisuje ręczny lub automatyczny sukces w Sejfie."""
    _validate_summary(summary)

    fragment = _create_fragment(
        user=user,
        summary=summary,
        source_tool=source_tool,
        memory_type=AIMemoryFragment.MemoryType.SUCCESS,
        path_code=path_code,
        payload=payload,
        is_favorite=is_favorite,
    )

    if not log_activity:
        return fragment, 0

    action, activity = _success_activity_for_source(source_tool)
    xp_awarded = _reward_and_log(user, fragment, action, activity)
    return fragment, xp_awarded


def record_achievement(
    user,
    summary: str,
    *,
    source_tool: str,
    path_code: Optional[str] = None,
    payload: Optional[Dict] = None,
    is_favorite: bool = False,
    log_activity: bool = True,
) -> Tuple[AIMemoryFragment, int]:
    """Zapisuje osiągnięcie pochodzące z innego narzędzia."""
    _validate_summary(summary)

    fragment = _create_fragment(
        user=user,
        summary=summary,
        source_tool=source_tool,
        memory_type=AIMemoryFragment.MemoryType.ACHIEVEMENT,
        path_code=path_code,
        payload=payload,
        is_favorite=is_favorite,
    )

    if not log_activity:
        return fragment, 0

    xp_awarded = _reward_and_log(
        user,
        fragment,
        action_type='SUCCESS_VAULT_ACHIEVEMENT_RECORDED',
        activity_type=ActivityType.SUCCESS_VAULT_ACHIEVEMENT_RECORDED,
    )
    return fragment, xp_awarded
