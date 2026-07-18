# アクセスカウンタの実装

## 概要
サイトのフッターに、外部の無料バッジサービスを使ったアクセスカウンタを追加した。

## 実装内容

### カウンタサービス
- [visitor-badge.laobi.icu](https://visitor-badge.laobi.icu/) の無料バッジを使用
- サインアップ不要。`<img>` タグでURLを指定するだけでカウント・表示ができる
- URL形式：`https://visitor-badge.laobi.icu/badge?page_id=<一意な識別子>`
  - 今回は `yuya0421.yuya0421-homepage` を識別子として使用（他サイトと衝突しないように）
- 注意：外部サービスへの依存が発生する（このサービスが停止するとバッジは表示されなくなる）

### `index.html`
`<footer>` 内、著作権表示の下に以下を追加：
```html
<p class="visitor-badge">
  <img src="https://visitor-badge.laobi.icu/badge?page_id=yuya0421.yuya0421-homepage" alt="アクセスカウンター" />
</p>
```

### `style.css`
`footer` は既存の `text-align: center` でセンタリングされるため、バッジと著作権表示の
間に余白を入れるだけの軽い追記：
```css
.visitor-badge {
  margin-top: 8px;
}
```

## 変更ファイル一覧
- `index.html`（変更：フッターにバッジ追加）
- `style.css`（変更：`.visitor-badge` の余白追加）
- `docs/20260718_AccessCounter.md`（本ファイル）

## 動作確認方法
- `index.html` をブラウザで開き、フッターに「visitors」とカウント数のバッジが表示されることを確認
- ページをリロードするとカウントが増えることを確認（実際にブラウザで確認済み：初回表示で `1` と表示された）
- 著作権表示とバッジが縦に並び、中央寄せされて見た目が崩れていないことを確認

## 対応コミット
このファイルは、上記コード変更と同じコミットに含めてコミットしている。
