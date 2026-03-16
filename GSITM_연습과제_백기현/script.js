const DB_KEY = "GSITM_BOARD_DATA";
let boardData = []; // 게시글 데이터
let currentId = null; // 선택된 게시글 번호
let nowPage = 1; // 현재 페이지
const perPage = 15; // 한 페이지에서 15개씩 보기

// 시작 시점
window.onload = function () {
  initData();
  bindEvents();
  refreshUI();
};

// 데이터 로드
function initData() {
  const json = localStorage.getItem(DB_KEY);
  if (json) {
    boardData = JSON.parse(json);
  }
}

// 이벤트 연결
function bindEvents() {
  document.getElementById("btnSearch").onclick = () => {
    nowPage = 1;
    refreshUI();
  };
  document.getElementById("btnGoHome").onclick = moveHome;
  document.getElementById("searchWord").onkeyup = (e) => {
    if (e.key === "Enter") {
      nowPage = 1;
      refreshUI();
    }
  };
  // 액션 버튼들
  document.getElementById("btnSave").onclick = savePost;
  document.getElementById("btnCancel").onclick = moveHome;
  document.getElementById("btnEdit").onclick = () => openForm(true);
  document.getElementById("btnDelete").onclick = deletePost; // 아래에서 Swal 적용됨
  document.getElementById("btnToList").onclick = moveHome;

  // 트리 화살표 접기/펴기
  document.getElementById("arrowBtn").onclick = function (e) {
    e.stopPropagation();
    document.getElementById("rootFolder").classList.toggle("collapsed");
  };

  // zboard_list 폴더 더블클릭 -> 홈 이동
  document.getElementById("rootFolder").ondblclick = function (e) {
    e.stopPropagation();
    moveHome();
  };

  // 왼쪽 메뉴 우클릭 제어
  document.addEventListener("contextmenu", function (e) {
    const sidebar = document.getElementById("sidebarArea");
    const menu = document.getElementById("ctxMenu");

    if (sidebar && sidebar.contains(e.target)) {
      e.preventDefault();
      menu.style.display = "block";
      menu.style.left = e.clientX + "px";
      menu.style.top = e.clientY + "px";

      const item = e.target.closest(".tree-item");
      if (item) {
        currentId = Number(item.dataset.id);
        menu.querySelector('[data-act="edit"]').style.display = "block";
        menu.querySelector('[data-act="delete"]').style.display = "block";
        refreshUI();
      } else {
        menu.querySelector('[data-act="edit"]').style.display = "none";
        menu.querySelector('[data-act="delete"]').style.display = "none";
      }
    } else {
      menu.style.display = "none";
    }
  });
  // 왼쪽 메뉴가 아닌 다른 곳에서 우클릭 하면 우클릭 이벤트 닫기
  window.onclick = () =>
    (document.getElementById("ctxMenu").style.display = "none");

  // 우클릭 메뉴 액션
  document.querySelectorAll(".ctx-item").forEach((btn) => {
    btn.onclick = function (e) {
      const act = e.currentTarget.dataset.act;
      if (act === "new") {
        currentId = null;
        openForm(false);
      } else if (act === "edit") {
        if (currentId) openForm(true);
      } else if (act === "delete") {
        if (currentId) deletePost();
      }
    };
  });
}

// 화면 그리기
function refreshUI() {
  const word = document.getElementById("searchWord").value.toLowerCase();
  const treeTarget = document.getElementById("treeItems");
  const tableTarget = document.getElementById("tableBody");

  treeTarget.innerHTML = "";
  tableTarget.innerHTML = "";

  const filtered = boardData.filter(
    (p) =>
      (p.title || "").toLowerCase().includes(word) ||
      (p.user || "").toLowerCase().includes(word),
  );

  // 트리 리스트
  filtered.forEach((p) => {
    const li = document.createElement("li");
    li.className = `tree-item ${currentId === p.id ? "active" : ""}`;
    li.dataset.id = p.id;
    li.innerHTML = `<span class="bullet">○</span><span class="icon-purp"></span><span>${p.title}</span>`;
    li.onclick = (e) => {
      e.stopPropagation();
      viewDetail(p.id);
    };
    treeTarget.appendChild(li);
  });

  // 테이블 목록
  const isDetail =
    document.getElementById("detailPage").style.display === "block";
  if (!isDetail && filtered.length > 0) {
    document.getElementById("gridTable").style.display = "block";
    const start = (nowPage - 1) * perPage;
    const pageItems = filtered.slice(start, start + perPage);

    pageItems.forEach((p, idx) => {
      const tr = document.createElement("tr");
      const rowNo = filtered.length - start - idx;
      tr.innerHTML = `
                <td style="text-align:center">${rowNo}</td>
                <td style="font-weight:bold; color:#0b4a8b; cursor:pointer;">${p.title}</td>
                <td>${p.user}</td>
                <td>${p.date}</td>
            `;
      tr.onclick = () => viewDetail(p.id);
      tableTarget.appendChild(tr);
    });
    drawPagination(filtered.length);
  } else {
    document.getElementById("gridTable").style.display = "none";
    document.getElementById("pagingBox").innerHTML = "";
  }
  // 숫자 카운트 업데이트
  document.getElementById("sideCnt").innerText = `(${filtered.length})`;
  document.getElementById("mainCnt").innerText = `(${filtered.length})`;
}

// 하단 페이지 번호
function drawPagination(total) {
  const area = document.getElementById("pagingBox");
  area.innerHTML = "";
  const max = Math.ceil(total / perPage);
  if (max <= 1) return;

  for (let i = 1; i <= max; i++) {
    const btn = document.createElement("button");
    btn.className = `pag-btn ${nowPage === i ? "active" : ""}`;
    btn.innerText = i;
    btn.onclick = () => {
      nowPage = i;
      refreshUI();
    };
    area.appendChild(btn);
  }
}

// 게시글 상세 보기
function viewDetail(id) {
  currentId = id;
  const post = boardData.find((p) => p.id === id);
  if (!post) return;

  document.getElementById("formArea").style.display = "none";
  document.getElementById("viewArea").style.display = "flex";
  document.getElementById("gridTable").style.display = "none";
  document.getElementById("alvBar").style.display = "none";
  document.getElementById("pagingBox").style.display = "none";
  document.getElementById("detailPage").style.display = "block";

  document.getElementById("pageMainTitle").innerText = "게시판 상세 조회";
  document.getElementById("detTitle").innerText = post.title;
  document.getElementById("detUser").innerText = post.user;
  document.getElementById("detDate").innerText = post.date;
  document.getElementById("detBody").innerText = post.body;

  refreshUI();
}
// 메인 화면으로 돌아가기
function moveHome() {
  currentId = null;
  nowPage = 1;
  document.getElementById("formArea").style.display = "none";
  document.getElementById("viewArea").style.display = "flex";
  document.getElementById("detailPage").style.display = "none";
  document.getElementById("gridTable").style.display = "block";
  document.getElementById("alvBar").style.display = "flex";
  document.getElementById("pagingBox").style.display = "flex";
  document.getElementById("pageMainTitle").innerText = "게시판 메인 (Home)";
  refreshUI();
}

// 입력 폼 열기
function openForm(isEdit) {
  document.getElementById("viewArea").style.display = "none";
  document.getElementById("formArea").style.display = "block";

  if (isEdit) {
    const p = boardData.find((item) => item.id === currentId);
    document.getElementById("pageMainTitle").innerText = "게시글 수정";
    document.getElementById("inpUser").value = p.user;
    document.getElementById("inpTitle").value = p.title;
    document.getElementById("inpBody").value = p.body;
    document.getElementById("statusLabel").innerText = "Update Entry";
  } else {
    document.getElementById("pageMainTitle").innerText = "게시글 생성";
    document.getElementById("inpUser").value = "";
    document.getElementById("inpTitle").value = "";
    document.getElementById("inpBody").value = "";
    document.getElementById("statusLabel").innerText = "New Entry";
  }
}

// 저장 로직 (SweetAlert2 적용)
function savePost() {
  const u = document.getElementById("inpUser").value.trim();
  const t = document.getElementById("inpTitle").value.trim();
  const b = document.getElementById("inpBody").value.trim();

  if (!u || !t) {
    Swal.fire("입력 오류", "작성자와 제목을 입력해 주세요.", "error");
    return;
  }

  if (currentId) {
    const idx = boardData.findIndex((p) => p.id === currentId);
    if (idx !== -1) {
      boardData[idx].user = u;
      boardData[idx].title = t;
      boardData[idx].body = b;
    }
  } else {
    boardData.unshift({
      id: Date.now(),
      user: u,
      title: t,
      body: b,
      date: new Date().toLocaleDateString(),
    });
  }

  localStorage.setItem(DB_KEY, JSON.stringify(boardData));

  Swal.fire({
    title: "저장 완료",
    text: "데이터가 성공적으로 저장되었습니다.",
    icon: "success",
    confirmButtonColor: "#0b4a8b",
  }).then(() => {
    moveHome();
  });
}

// 삭제 로직 (SweetAlert2 적용)
function deletePost() {
  if (!currentId) return;

  Swal.fire({
    title: "해당 글을 삭제하시겠습니까?",
    text: "삭제된 데이터는 복구할 수 없습니다.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "삭제",
    cancelButtonText: "취소",
  }).then((result) => {
    if (result.isConfirmed) {
      boardData = boardData.filter((p) => p.id !== currentId);
      localStorage.setItem(DB_KEY, JSON.stringify(boardData));

      Swal.fire("삭제됨", "게시글이 삭제되었습니다.", "success").then(() => {
        moveHome();
      });
    }
  });
}
