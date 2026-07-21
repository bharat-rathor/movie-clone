/**
 * StreamFlix Card Factory
 * Renders all card types from data objects
 */

const Cards = (function () {
    'use strict';

    // ── Helpers ───────────────────────────────────────
    function _detailUrl(item) {
        const t = item.type || 'movie';
        if (t === 'series') return `../series/series-details.html?id=${item.id}`;
        if (t === 'anime')  return `../anime/anime-details.html?id=${item.id}`;
        return `../movies/movie-details.html?id=${item.id}`;
    }

    function _playerUrl(item) {
        const t = item.type || 'movie';
        if (t === 'series') return `../series/episode-player.html?id=${item.id}`;
        if (t === 'anime')  return `../anime/anime-player.html?id=${item.id}`;
        return `../movies/movie-player.html?id=${item.id}`;
    }

    function _fmtDuration(item) {
        if (item.duration) return `${item.duration}m`;
        if (item.seasons)  return `${item.seasons}S`;
        if (item.episodes) return `${item.episodes} ep`;
        return '';
    }

    // ── Portrait Card ─────────────────────────────────
    function portrait(item, opts = {}) {
        const { rank = 0 } = opts;
        const inWL = window.Store?.isInWatchlist?.(item.id);
        const detUrl = _detailUrl(item);
        const plUrl  = _playerUrl(item);
        const imgSrc = item.poster || `https://picsum.photos/seed/${item.id}/300/450`;

        return `
        <div class="sf-card card-portrait" tabindex="0" role="button" aria-label="View ${item.title}"
             onclick="window.location.href='${detUrl}'"
             onkeypress="if(event.key==='Enter') window.location.href='${detUrl}'">

            <img src="${imgSrc}" alt="${item.title}" loading="lazy"
                 onerror="this.src='https://placehold.co/300x450/0e1018/ffffff?text=${encodeURIComponent(item.title)}'">

            ${item.is_live ? `<span class="card-badge-tl badge-live-animated">LIVE</span>` : ''}
            ${item.quality ? `<span class="card-badge-tr badge-quality badge-${(item.quality||'').toLowerCase()}">${item.quality}</span>` : ''}

            <div class="card-overlay">
                <div class="card-title">${item.title}</div>
                <div class="card-meta">
                    <span class="imdb-badge" style="font-size:8px; padding:1px 5px;"><i class="fas fa-star"></i> ${item.imdb_rating}</span>
                    ${item.year ? `<span>${item.year}</span>` : ''}
                    ${_fmtDuration(item) ? `<span>${_fmtDuration(item)}</span>` : ''}
                </div>
                <div class="card-actions">
                    <button class="card-btn play" title="Play"
                        onclick="event.stopPropagation(); window.location.href='${plUrl}'">
                        <i class="fas fa-play" style="margin-left:1px;"></i>
                    </button>
                    <button class="card-btn ${inWL ? 'is-active' : ''}" title="My List"
                        onclick="event.stopPropagation(); Cards.toggleWatchlist(this,'${item.id}')">
                        <i class="bi bi-bookmark${inWL ? '-check-fill' : '-plus'}"></i>
                    </button>
                    <button class="card-btn" title="Like"
                        onclick="event.stopPropagation(); Cards.toggleLike(this,'${item.id}')">
                        <i class="bi bi-heart${window.Store?.isLiked?.(item.id) ? '-fill' : ''}"></i>
                    </button>
                </div>
            </div>
        </div>`;
    }

    // ── Landscape Card ────────────────────────────────
    function landscape(item, opts = {}) {
        const detUrl = _detailUrl(item);
        const plUrl  = _playerUrl(item);
        const imgSrc = item.backdrop || item.poster || `https://picsum.photos/seed/${item.id}/680/382`;

        return `
        <div class="sf-card card-landscape" tabindex="0" role="button" aria-label="View ${item.title}"
             onclick="window.location.href='${detUrl}'"
             onkeypress="if(event.key==='Enter') window.location.href='${detUrl}'">

            <img src="${imgSrc}" alt="${item.title}" loading="lazy"
                 onerror="this.src='https://placehold.co/680x382/0e1018/ffffff?text=${encodeURIComponent(item.title)}'">

            ${item.is_new ? `<span class="card-badge-tl badge-quality badge-new">NEW</span>` : ''}
            ${item.quality ? `<span class="card-badge-tr badge-quality badge-${(item.quality||'').toLowerCase()}">${item.quality}</span>` : ''}

            <div class="card-overlay">
                <div class="card-title">${item.title}</div>
                <div class="card-meta">
                    <span class="imdb-badge" style="font-size:8px; padding:1px 5px;"><i class="fas fa-star"></i> ${item.imdb_rating}</span>
                    ${(item.genres || []).slice(0,2).join(' · ')}
                </div>
                <div class="card-actions">
                    <button class="card-btn play" title="Play"
                        onclick="event.stopPropagation(); window.location.href='${plUrl}'">
                        <i class="fas fa-play" style="margin-left:1px;"></i>
                    </button>
                    <button class="card-btn" title="My List"
                        onclick="event.stopPropagation(); Cards.toggleWatchlist(this,'${item.id}')">
                        <i class="bi bi-bookmark-plus"></i>
                    </button>
                </div>
            </div>
        </div>`;
    }

    // ── Continue Watching Card ────────────────────────
    function continueCard(item) {
        const plUrl  = _playerUrl(item);
        const progress = window.Store?.getProgress?.(item.id) || Math.floor(Math.random() * 80 + 10);
        const imgSrc = item.backdrop || item.poster || `https://picsum.photos/seed/${item.id}/560/316`;

        return `
        <div class="sf-card card-continue" onclick="window.location.href='${plUrl}'" style="position:relative;">
            <img src="${imgSrc}" alt="${item.title}" loading="lazy"
                 onerror="this.src='https://placehold.co/560x316/0e1018/ffffff?text=${encodeURIComponent(item.title)}'">
            <div class="card-overlay">
                <div class="card-title">${item.title}</div>
                <div class="card-meta" style="margin-bottom:6px;">
                    <span style="font-size:11px; color:var(--text-muted);">${100 - progress}% remaining</span>
                </div>
            </div>
            <div class="card-progress">
                <div class="card-progress-fill" style="width:${progress}%"></div>
            </div>
        </div>`;
    }

    // ── Top 10 Card ───────────────────────────────────
    function top10(item, rank) {
        const detUrl = _detailUrl(item);
        const imgSrc = item.poster || `https://picsum.photos/seed/${item.id}/300/450`;

        return `
        <div style="position:relative; flex-shrink:0; margin-left: 36px;">
            <div class="top10-number">${rank}</div>
            <div class="sf-card card-portrait" style="position:relative; z-index:1;"
                 onclick="window.location.href='${detUrl}'" tabindex="0" role="button">
                <img src="${imgSrc}" alt="${item.title}" loading="lazy"
                     onerror="this.src='https://placehold.co/300x450/0e1018/ffffff?text=${encodeURIComponent(item.title)}'">
                ${item.quality ? `<span class="card-badge-tr badge-quality badge-${(item.quality||'').toLowerCase()}">${item.quality}</span>` : ''}
                <div class="card-overlay">
                    <div class="card-title">${item.title}</div>
                    <div class="card-meta">
                        <span class="imdb-badge" style="font-size:8px;"><i class="fas fa-star"></i> ${item.imdb_rating}</span>
                    </div>
                </div>
            </div>
        </div>`;
    }

    // ── Match Card ────────────────────────────────────
    function match(m) {
        const statusColor = m.status === 'LIVE' ? 'var(--accent-red)' : 'var(--accent-gold)';
        return `
        <div class="match-card" onclick="window.location.href='../sports/live-match.html?id=${m.id}'">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--sp-4);">
                <span style="font-size:10px;font-weight:700;background:${statusColor};color:${m.status==='LIVE'?'#fff':'#000'};padding:2px 8px;border-radius:3px;letter-spacing:0.5px;">
                    ${m.status === 'LIVE' ? '● LIVE' : m.status}
                </span>
                <span style="font-size:11px;color:var(--text-muted);">${m.sport?.toUpperCase()} · ${(m.venue||'').split(',')[0]}</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-around;gap:var(--sp-4);margin-bottom:var(--sp-4);">
                <div style="text-align:center;">
                    <img src="${m.team1?.flag}" alt="${m.team1?.name}" style="height:36px;margin:0 auto var(--sp-2);border-radius:3px;">
                    <div style="font-weight:700;font-size:var(--text-sm);">${m.team1?.name}</div>
                    ${m.team1?.score !== '-' ? `<div style="color:var(--accent-green);font-size:var(--text-sm);font-weight:600;">${m.team1?.score}</div>` : ''}
                </div>
                <div style="font-size:var(--text-xs);font-weight:700;color:var(--text-muted);padding:var(--sp-2) var(--sp-3);background:var(--glass-bg);border-radius:var(--r-sm);border:1px solid var(--border);">VS</div>
                <div style="text-align:center;">
                    <img src="${m.team2?.flag}" alt="${m.team2?.name}" style="height:36px;margin:0 auto var(--sp-2);border-radius:3px;">
                    <div style="font-weight:700;font-size:var(--text-sm);">${m.team2?.name}</div>
                    ${m.team2?.score !== '-' ? `<div style="color:var(--text-muted);font-size:var(--text-sm);">${m.team2?.score}</div>` : ''}
                </div>
            </div>
            ${m.commentary ? `<p style="font-size:11px;color:var(--text-muted);font-style:italic;margin:0;">"${m.commentary}"</p>` : ''}
            ${m.status === 'LIVE' ? `<a href="../sports/live-match.html?id=${m.id}" class="btn-sf btn-primary" style="width:100%;margin-top:var(--sp-3);justify-content:center;border-radius:var(--r-sm);padding:var(--sp-2) var(--sp-4);font-size:var(--text-sm);" onclick="event.stopPropagation()"><i class="fas fa-play me-2"></i>Watch Live</a>` : ''}
        </div>`;
    }

    // ── Channel Card ──────────────────────────────────
    function channel(ch) {
        return `
        <a href="../live/tv-player.html?id=${ch.id}" class="channel-card">
            ${ch.is_live ? `<div class="badge-live-animated" style="margin-bottom:var(--sp-2);">LIVE</div>` : ''}
            <img src="${ch.logo}" alt="${ch.name}" class="channel-logo"
                 onerror="this.src='https://placehold.co/120x60/11131b/ffffff?text=${encodeURIComponent(ch.name)}'">
            <div class="channel-name">${ch.name}</div>
            <div class="channel-show">${ch.current_show}</div>
        </a>`;
    }

    // ── Genre Card ────────────────────────────────────
    function genre(g) {
        return `
        <a href="../category/genre.html?slug=${g.slug}" class="genre-card" style="background-color:${g.color}18; border-color:${g.color}30;">
            <i class="gc-icon fas ${g.icon}" style="color:${g.color};"></i>
            <span class="gc-name">${g.name}</span>
        </a>`;
    }

    // ── Skeleton ──────────────────────────────────────
    function skeleton(type = 'portrait', count = 4) {
        const cls = type === 'landscape' ? 'landscape' : type === 'continue' ? 'continue' : 'portrait';
        return Array(count).fill(`<div class="card-skeleton ${cls} skeleton"></div>`).join('');
    }

    // ── Render helpers ────────────────────────────────
    function renderRow(id, items, type = 'portrait') {
        const el = document.getElementById(id);
        if (!el) return;
        if (!items?.length) {
            el.innerHTML = `<div style="padding:var(--sp-8);color:var(--text-muted);font-size:var(--text-sm);">No content available.</div>`;
            return;
        }
        const fn = type === 'landscape' ? landscape : type === 'top10' ? (item, i) => top10(item, i+1) : portrait;
        el.innerHTML = items.map((item, i) => fn(item, i)).join('');
    }

    function renderContinue(id, items) {
        const el = document.getElementById(id);
        if (!el) return;
        el.innerHTML = items.map(continueCard).join('');
    }

    function renderGenreGrid(id, genres) {
        const el = document.getElementById(id);
        if (!el) return;
        el.innerHTML = genres.map(g => genre(g)).join('');
    }

    function renderMatches(id, matches) {
        const el = document.getElementById(id);
        if (!el) return;
        el.innerHTML = matches.map(m => match(m)).join('');
    }

    function renderChannels(id, channels) {
        const el = document.getElementById(id);
        if (!el) return;
        el.innerHTML = channels.map(c => channel(c)).join('');
    }

    // ── Action Handlers ───────────────────────────────
    function toggleWatchlist(btn, id) {
        const item = { id, type: 'movie' };
        const added = Store?.addToWatchlist(item);
        const icon = btn?.querySelector('i');
        if (icon) icon.className = `bi bi-bookmark${added ? '-check-fill' : '-plus'}`;
        btn?.classList.toggle('is-active', added);
        _toast(added ? '✓ Added to My List' : 'Removed from list', added ? 'var(--accent-green)' : 'var(--text-muted)');
    }

    function toggleLike(btn, id) {
        const liked = Store?.toggleLike?.({ id });
        const icon = btn?.querySelector('i');
        if (icon) icon.className = `bi bi-heart${liked ? '-fill' : ''}`;
        btn?.classList.toggle('is-active', liked);
        _toast(liked ? '♥ Liked!' : 'Unliked', liked ? 'var(--accent-pink)' : 'var(--text-muted)');
    }

    function _toast(msg, bg) {
        if (!window.Toastify) return;
        Toastify({ text: msg, duration: 2200, gravity: 'bottom', position: 'right',
            style: { background: bg, borderRadius: '6px', fontSize: '13px', padding: '8px 16px' }
        }).showToast();
    }

    return {
        portrait, landscape, continueCard, top10, match, channel, genre, skeleton,
        renderRow, renderContinue, renderGenreGrid, renderMatches, renderChannels,
        toggleWatchlist, toggleLike
    };
})();

window.Cards = Cards;
