# Y0mogi VPM Repository

Y0mogi が管理する [VRChat Package Manager (VPM)](https://vcc.docs.vrchat.com/vpm/) のパッケージ一覧です。

## リポジトリURL

```text
https://y0mogi.github.io/vpm-repository/index.json
```

VCC（VRChat Creator Companion）のリポジトリ追加画面に、このURLを入力してください。

> 現在、公開中のパッケージはありません。パッケージを追加すると、この一覧へ自動的に反映されます。

## パッケージを掲載する

GitHub Releasesで配布するVPMパッケージは、[`source.json`](source.json) の `githubRepos` に `owner/repository` 形式で追加します。

```json
"githubRepos": [
  "Y0mogi/package-repository"
]
```

GitHub以外で配布するZIPは、`packages` にパッケージIDとリリースURLを追加します。ZIP直下には有効な `package.json` が必要です。

`main` ブランチの `source.json` を更新すると、[`Build Repo Listing`](.github/workflows/build-listing.yml) が一覧を生成し、GitHub Pagesへ自動公開します。

## 関連資料

- [VPMリポジトリ形式](https://vcc.docs.vrchat.com/vpm/repos/)
- [パッケージ一覧の作成方法](https://vcc.docs.vrchat.com/guides/create-listing/)
- [公式VPMパッケージテンプレート](https://github.com/vrchat-community/template-package)
