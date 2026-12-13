# Q07K.dev Blog

Markdown으로 글을 쓰면 Eleventy가 정적 HTML을 만듭니다. GitHub Pages의 프로젝트 주소 `https://q07k.github.io/q07k-dev-blog/`를 기준으로 설정했습니다.

## 내 컴퓨터에서 보기

Node.js 22.20 이상에서 아래 명령을 실행합니다. 배포 환경은 Node.js 24입니다.

```sh
npm ci
npm run dev
```

터미널에 표시된 주소를 엽니다. 기본 주소는 [로컬 블로그](http://localhost:8080/q07k-dev-blog/)입니다. 파일을 저장하면 화면이 갱신됩니다.

## 새 글 쓰기

`src/posts/`에 영문 소문자와 하이픈으로 파일 이름을 정합니다. 예를 들어 `cache-keys.md`는 `/q07k-dev-blog/posts/cache-keys/`에 게시됩니다. 이 폴더에 있는 모든 글이 공개되므로 발행 전 초안은 따로 보관합니다.

```markdown
---
title: 캐시 키를 어떻게 정할까?
description: 응답이 언어마다 달라진다면 캐시 키에 언어를 포함해 다른 언어의 응답이 섞이지 않도록 합니다.
date: 2026-12-12
topics: [HTTP, 캐시]
image: folder.webp
---

## 어떤 요청으로 재현할 수 있나요?

본문에 재현 조건과 코드, 결과를 적습니다. 확인에 사용한 자료는 해당 문단에 연결합니다.
```

- `description`은 글 첫 문단과 검색·공유용 설명에 함께 쓰입니다. 요약만 읽어도 글의 답을 알 수 있게 작성합니다.
- `date`는 발행일입니다. 본문을 수정하면 `updated: 2026-12-13`처럼 실제 수정일을 추가합니다.
- `image`에는 `src/assets/` 안의 파일 이름을 적습니다. 생략하면 `folder.webp`를 사용합니다.
- 다른 글을 연결할 때는 실제 발행된 글의 경로를 사용하세요. 빌드할 때 사이트 경로가 붙습니다.

## 검사와 배포

`npm test`로 빌드와 검사를 실행합니다. 생성된 `_site/`의 링크, 본문, 대표 주소, 구조화 데이터, RSS와 색인을 확인합니다.

발행한 글이 없어도 사이트를 배포할 수 있습니다. `local-drafts/`에 보관한 초안은 Git과 빌드에서 제외됩니다.

[저장소의 Pages 설정](https://github.com/Q07K/q07k-dev-blog/settings/pages)에서 **Source → GitHub Actions**를 선택합니다. 이후 `main`에 푸시하면 [배포 워크플로](.github/workflows/pages.yml)가 검사를 통과한 `_site/`만 게시합니다.

## 방문 분석과 댓글

[Actions 변수](https://github.com/Q07K/q07k-dev-blog/settings/variables/actions)를 변경하면 다음 Pages 빌드부터 적용됩니다. 즉시 반영하려면 Publish blog 워크플로를 수동 실행하세요.

- `GA4_MEASUREMENT_ID`에 웹 스트림의 `G-` 측정 ID를 넣습니다. 향상된 측정 외에 본문의 코드 복사(`code_copy`)와 다른 글 링크 클릭(`related_post_click`, 경로는 `post_path`)을 집계합니다. 404와 발행 테스트 글(`/posts/test/`), Giscus 로그인에서 돌아온 페이지는 제외합니다.
- `GISCUS_ENABLED`가 `true`이면 글 하단에서 Giscus를 불러옵니다. 댓글은 Announcements 카테고리에서 글의 주소 경로로 구분하므로 발행 후 파일 이름을 변경하면 연결이 달라집니다.
- 변수를 비우면 해당 기능이 꺼집니다. 로컬 미리보기에서는 두 서비스 모두 호출하지 않습니다. 저장소를 바꿀 때는 Giscus 앱 설치와 `src/assets/blog.js`의 저장소 및 카테고리 ID를 확인하세요.

## 검색 설정

사이트 주소가 바뀌면 [사이트 설정](src/_data/site.js)의 `url`을 끝에 슬래시가 붙은 주소로 수정합니다. 이 값으로 내부 경로와 대표 주소, 공유 이미지 링크를 계산합니다.

- 배포 후 [사이트맵](https://q07k.github.io/q07k-dev-blog/sitemap.xml)을 Google Search Console에 제출할 수 있습니다. [RSS](https://q07k.github.io/q07k-dev-blog/feed.xml)에서도 새 글을 확인할 수 있습니다.
- [게시글 구조화 데이터](https://developers.google.com/search/docs/appearance/structured-data/article)는 화면에 보이는 제목과 요약, 작성자, 날짜를 사용합니다. 글의 소제목 옆 `#`을 눌러 해당 절의 링크를 공유할 수 있습니다.
- [Google AI 검색 가이드](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)에 따라 본문과 출처를 정적 HTML로 제공합니다. `llms.txt`는 제목과 요약을 모은 보조 목록입니다. 검색 노출이나 AI 인용을 보장하지 않습니다.
- [robots.txt 적용 범위](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec)는 호스트 최상위 기준입니다. 이 프로젝트의 하위 경로에는 별도 파일을 만들지 않습니다.

글꼴은 [Pretendard](https://github.com/orioncactus/pretendard)를 사용합니다. 빌드할 때 글꼴과 함께 라이선스 파일을 복사합니다.
