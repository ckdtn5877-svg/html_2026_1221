// 1. 메인 배너의 이전, 다음 버튼
var slides = document.querySelectorAll(".slide");
var current = 0;

function showSlide(number) {
    slides[current].style.display = "none";
    if (number < 0) number = slides.length - 1;
    if (number >= slides.length) number = 0;
    current = number;
    slides[current].style.display = "block";
    document.getElementById("count").textContent = (current + 1) + " / " + slides.length;
}

if (slides.length > 0) {
    document.getElementById("prev").onclick = function() { showSlide(current - 1); };
    document.getElementById("next").onclick = function() { showSlide(current + 1); };
}

// 2. 찜한 숙소 번호를 현재 브라우저에 저장합니다.
var saved = JSON.parse(localStorage.getItem("stayLikes") || "[]");

function likeButton(id) {
    var label = saved.includes(id) ? "♥ 찜 취소" : "♡ 찜하기";
    return '<button class="like" onclick="toggleLike(' + id + ', this)">' + label + '</button>';
}

function toggleLike(id, button) {
    var index = saved.indexOf(id);
    if (index == -1) {
        saved.push(id);
        button.textContent = "♥ 찜 취소";
    } else {
        saved.splice(index, 1);
        button.textContent = "♡ 찜하기";
    }
    localStorage.setItem("stayLikes", JSON.stringify(saved));
    if (group == "찜") showList();
}

// 3. 숙소 한 곳의 정보를 카드로 만듭니다.
function card(room) {
    return `<article>
        <a href="detail.html?id=${room.id}">
            <div class="photo"><img src="${room.photo}" alt="${room.name}"></div>
            <p>${room.area} · 기준 ${room.people}인</p>
            <h3>${room.name}</h3>
            <strong>${room.price.toLocaleString("ko-KR")}원</strong> / 1박
        </a>
        ${likeButton(room.id)}
    </article>`;
}

// 4. 메인에서는 각 분류의 첫 네 곳만 보여줍니다.
function showGroup(name) {
    var html = "";
    var count = 0;
    for (var i = 0; i < stays.length; i++) {
        if (stays[i].group == name) {
            html += card(stays[i]);
            count++;
            if (count == 4) break;
        }
    }
    document.getElementById(name).innerHTML = html;
}

if (slides.length > 0) {
    showGroup("추천");
    showGroup("신규");
    showGroup("할인");
}

// 5. 주소에 있는 분류와 검색어를 읽어 목록을 만듭니다.
var params = new URLSearchParams(location.search);
var group = params.get("group");
var keyword = (params.get("q") || "").trim();
var list = document.getElementById("list");

function showList() {
    var title = document.getElementById("title");
    if (group == "찜") title.textContent = "찜한 숙소";
    if (group != "찜" && group) title.textContent = group + " 숙소";
    if (keyword) title.textContent = "‘" + keyword + "’ 검색 결과";

    var html = "";
    for (var i = 0; i < stays.length; i++) {
        var room = stays[i];
        var info = room.area + " " + room.name;
        if (group == "찜" && !saved.includes(room.id)) continue;
        if (group && group != "찜" && room.group != group) continue;
        if (!info.toLowerCase().includes(keyword.toLowerCase())) continue;
        html += card(room);
    }
    if (html == "") html = "<p>해당하는 숙소가 없습니다.</p>";
    list.innerHTML = html;
}

if (list) showList();

// 6. 카드에서 선택한 번호와 일치하는 숙소를 찾습니다.
var detail = document.getElementById("detail");
if (detail) {
    detail.textContent = "숙소를 찾을 수 없습니다.";
    for (var i = 0; i < stays.length; i++) {
        var room = stays[i];
        if (String(room.id) == params.get("id")) {
            detail.innerHTML = `<img src="${room.photo}" alt="${room.name}">
                <div>
                    <p>${room.area} · 기준 ${room.people}인</p>
                    <h1>${room.name}</h1>
                    <p>${room.text}</p>
                    <strong>${room.price.toLocaleString("ko-KR")}원</strong> / 1박
                    ${likeButton(room.id)}
                </div>`;
            break;
        }
    }
}
