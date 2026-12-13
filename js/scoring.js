(function (root, factory) {
  const dataModule =
    typeof module === 'object' && module.exports
      ? require('./questions.js')
      : root.BigFiveData;
  const mbtiModule =
    typeof module === 'object' && module.exports
      ? require('./mbti.js')
      : root.BigFiveMbti;
  const api = factory(dataModule, mbtiModule);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.BigFiveScoring = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (data, mbti) {
  'use strict';

  const { TRAITS, TRAIT_ORDER, QUESTIONS } = data;
  const { buildMbtiReference } = mbti;

  /**
   * モードに応じた設問配列を返す
   * @param {'quick' | 'full'} mode
   */
  function getQuestionsForMode(mode) {
    if (mode === 'quick') {
      return QUESTIONS.filter((q) => q.quick);
    }
    return QUESTIONS.slice();
  }

  /**
   * 0〜100のスコアからバンドを判定する
   * @param {number} score
   * @returns {'low' | 'moderate' | 'high'}
   */
  function getScoreBand(score) {
    if (score >= 65) return 'high';
    if (score < 40) return 'low';
    return 'moderate';
  }

  /**
   * 回答マップ { [questionId]: 1..5 } からビッグファイブ結果を算出する
   * @param {Record<string, number>} answers
   * @param {'quick' | 'full'} mode
   */
  function scoreAssessment(answers, mode) {
    const questions = getQuestionsForMode(mode);
    const accum = {};
    TRAIT_ORDER.forEach((key) => {
      accum[key] = { sum: 0, count: 0, totalItems: 0 };
    });

    let answeredCount = 0;

    questions.forEach((q) => {
      accum[q.trait].totalItems += 1;
      const raw = Number(answers && answers[q.id]);
      if (Number.isInteger(raw) && raw >= 1 && raw <= 5) {
        const adjusted = q.reverse ? 6 - raw : raw;
        accum[q.trait].sum += adjusted;
        accum[q.trait].count += 1;
        answeredCount += 1;
      }
    });

    const scores = {};
    TRAIT_ORDER.forEach((key) => {
      const bucket = accum[key];
      const mean = bucket.count > 0 ? bucket.sum / bucket.count : 3;
      const percent = Math.round(((mean - 1) / 4) * 100);
      const band = getScoreBand(percent);
      const traitMeta = TRAITS[key];
      scores[key] = {
        key,
        name: traitMeta.name,
        enName: traitMeta.enName,
        color: traitMeta.color,
        mean: Number(mean.toFixed(2)),
        score: percent,
        band,
        bandInfo: traitMeta.bands[band],
        answered: bucket.count,
        total: bucket.totalItems
      };
    });

    const profile = buildPersonalityProfile(scores);

    return {
      mode: mode === 'quick' ? 'quick' : 'full',
      totalQuestions: questions.length,
      answeredCount,
      isComplete: answeredCount === questions.length,
      scores,
      profile
    };
  }

  /**
   * 5特性のスコア組み合わせからプロファイル要約を生成する
   * @param {Record<string, {score: number, band: string, name: string}>} scores
   */
  function buildPersonalityProfile(scores) {
    const o = scores.O.score;
    const c = scores.C.score;
    const e = scores.E.score;
    const a = scores.A.score;
    const n = scores.N.score;
    const stability = 100 - n;

    // 特性の偏差的なランキング (O, C, E, A, 情緒安定性)
    const positiveDimensions = [
      { key: 'O', label: '開放性', value: o },
      { key: 'C', label: '誠実性', value: c },
      { key: 'E', label: '外向性', value: e },
      { key: 'A', label: '協調性', value: a },
      { key: 'S', label: '情緒安定性', value: stability }
    ].sort((x, y) => y.value - x.value);

    const top = positiveDimensions[0];
    const second = positiveDimensions[1];

    const allModerate = TRAIT_ORDER.every((k) => scores[k].score >= 40 && scores[k].score < 65);

    let archetypeTitle = '';
    let archetypeSubtitle = '';
    let summary = '';

    if (allModerate) {
      archetypeTitle = '柔軟なバランス・アダプター';
      archetypeSubtitle = '状況に応じて姿勢を切り替えられる調和型';
      summary =
        '5つの特性すべてが中庸域にあり、極端な偏りが少ない柔軟なプロフィールです。発想と堅実さ、個人作業と協調、慎重さと行動力のいずれも状況に合わせて使い分けられる適応力が強みです。';
    } else if (o >= 65 && c >= 65) {
      archetypeTitle = '構想を形にするビジョナリー';
      archetypeSubtitle = '創造力 × 実行力';
      summary =
        '豊かな発想力（高い開放性）と、それを計画的にやり抜く力（高い誠実性）を兼ね備えています。アイデアを思いつくだけでなく、段取りを組んで現実に落とし込める希少な組み合わせです。';
    } else if (o >= 65 && e >= 65) {
      archetypeTitle = '人を巻き込むイノベーター';
      archetypeSubtitle = '好奇心 × 発信力';
      summary =
        '新しい視点やアイデアを楽しむ開放性と、周囲と積極的にエネルギーを共有する外向性が高めです。会話やコラボレーションを通じて斬新な企画を生み出し、場を前に進める力があります。';
    } else if (c >= 65 && a >= 65) {
      archetypeTitle = '信頼を集めるサポートリーダー';
      archetypeSubtitle = '誠実さ × 思いやり';
      summary =
        '責任感や計画性（誠実性）と、他者への共感や配慮（協調性）がともに高く表れています。約束を守りつつ周囲への気配りも欠かさないため、チームや組織の土台を支える存在になりやすいタイプです。';
    } else if (e >= 65 && a >= 65) {
      archetypeTitle = '場をつなぐコミュニティビルダー';
      archetypeSubtitle = '社交性 × 共感力';
      summary =
        '人との交流からエネルギーを得る外向性と、相手の立場を思いやる協調性の両方が高めです。初対面の場でも温かな空気をつくり、人と人を自然につなぐムードメーカーとしての魅力があります。';
    } else if (o >= 65 && n >= 65) {
      archetypeTitle = '繊細な感性のクリエイター';
      archetypeSubtitle = '探究心 × 豊かな感受性';
      summary =
        '知的好奇心や審美眼（開放性）と、微細な変化や感情を鋭く感じ取る繊細さ（神経症傾向）が組み合わさっています。物事の奥行きや人の心の機微を深く捉え、表現や思索に深みを出せるタイプです。';
    } else if (c >= 65 && stability >= 65) {
      archetypeTitle = '揺るぎない実務ストラテジスト';
      archetypeSubtitle = '自己規律 × 冷静な安定感';
      summary =
        '高い誠実性と安定したメンタル（低い神経症傾向）を併せ持ち、プレッシャーのかかる場面でも淡々と計画を遂行できます。困難な課題ほど頼りにされやすい着実な推進者です。';
    } else if (e < 40 && o >= 65) {
      archetypeTitle = '静かな探究者・ディープシンカー';
      archetypeSubtitle = '内省の集中力 × 知的探究';
      summary =
        '一人の時間や少人数での対話で力を蓄える内向性と、未知の概念を深掘りする開放性が際立っています。静かな環境で思考を研ぎ澄ませ、本質的な洞察を生み出すことが得意です。';
    } else if (a < 40 && c >= 65) {
      archetypeTitle = '合理的な目標達成者';
      archetypeSubtitle = '客観的判断 × 推進力';
      summary =
        '感情や同調圧力に流されにくい独立心と、目標に向けて規律正しく進む誠実性が組み合わさっています。シビアな意思決定や効率化が求められる場面で明晰な判断力を発揮します。';
    } else {
      const titleMap = {
        O: '知的好奇心あふれる探究タイプ',
        C: '着実に信頼を積み上げる堅実タイプ',
        E: '前向きなエネルギーを広げる社交タイプ',
        A: '周囲と調和を築く共感タイプ',
        S: '落ち着きと安心感をもたらす安定タイプ'
      };
      archetypeTitle = titleMap[top.key];
      archetypeSubtitle = `上位特性: ${top.label}・${second.label}`;
      summary = `5つの軸の中では「${top.label}（${top.value}点）」と「${second.label}（${second.value}点）」が相対的に高く表れています。自分らしい強みが発揮できる環境を選ぶことで、無理なく充実感を得やすい傾向があります。`;
    }

    // 行動・仕事・対人・ケアのアドバイス生成
    const insights = [
      {
        title: '思考と学習のスタイル',
        body:
          o >= 65
            ? '「なぜそうなるのか」という原理や新しい概念に触れるとモチベーションが高まります。多様なジャンルを横断して学ぶスタイルが合っています。'
            : o < 40
            ? '抽象的な理論よりも「実務でどう使えるか」という具体例から入ると理解がスムーズです。手順を体系化して積み上げる学習が向いています。'
            : '新しい理論のインプットと、実践的なスキルの反復の両方をバランスよく取り入れられます。'
      },
      {
        title: '対人コミュニケーション',
        body:
          (e >= 60 ? '積極的な対話を通じて関係性を広げるのが自然です。' : e < 40 ? '少人数での深い会話やテキストでの丁寧なやり取りで信頼を築きやすい傾向です。' : '大人数の場も1対1の対話も場面に応じて自然にこなせます。') +
          (a >= 60 ? ' 相手の気持ちを汲み取る優しさが強みですが、自分の希望も言葉にして伝えるとより健全な関係になります。' : a < 40 ? ' 率直で客観的な意見を出せるのが強みです。前置きに相手への敬意を添えると提案が通りやすくなります。' : ' 協調性と自己主張のバランスが取れています。')
      },
      {
        title: 'タスク推進とストレスケア',
        body:
          (c >= 60 ? '計画を立てて進める力が高いため、余白や休息も「予定」に組み込んでおくと燃え尽きを防げます。' : c < 40 ? '長い計画よりも、25分集中＋5分休憩のような短いサイクルと仕組み化が実行力を高めます。' : '優先順位を決めて進める力があり、必要に応じて柔軟に軌道修正できます。') +
          (n >= 65 ? ' 感受性が高い分、情報過多や睡眠不足が負担になりやすいため、意識的にデジタルから離れる時間が有効です。' : n < 40 ? ' ストレス耐性が高く冷静ですが、周囲が緊張している場面では意識して安心感の言語化をするとチームがまとまります。' : ' 適度な緊張感と切り替えのバランスを保ちやすい状態です。')
      }
    ];

    const mbtiReference = buildMbtiReference(scores);

    return {
      archetypeTitle,
      archetypeSubtitle,
      summary,
      topDimensions: positiveDimensions.slice(0, 2),
      insights,
      mbtiReference
    };
  }

  /**
   * クリップボードコピー用のテキストを生成する
   */
  function formatResultText(result) {
    const modeLabel = result.mode === 'quick' ? 'クイック診断（20問）' : '本格診断（50問）';
    const mbtiRef =
      (result.profile && result.profile.mbtiReference) || buildMbtiReference(result.scores);
    const lines = [
      `【Big Five 性格診断結果】(${modeLabel})`,
      `タイプ: ${result.profile.archetypeTitle}（${result.profile.archetypeSubtitle}）`,
      `16タイプ風参考コード: ${mbtiRef.fullCode}（${mbtiRef.typeInfo.title}）`,
      '',
      '■ 5特性スコア（0〜100）'
    ];

    TRAIT_ORDER.forEach((key) => {
      const s = result.scores[key];
      lines.push(`・${s.name}: ${s.score} / 100 [${s.bandInfo.label}]`);
    });

    lines.push('', '■ 総合コメント', result.profile.summary);
    return lines.join('\n');
  }

  /**
   * SNS・友人シェア用の短文テキストを生成する
   */
  function formatShareSnippet(result) {
    const mbtiRef =
      (result.profile && result.profile.mbtiReference) || buildMbtiReference(result.scores);
    const s = result.scores;
    return [
      `Big Five性格診断の結果は「${result.profile.archetypeTitle}」でした！`,
      `16タイプ換算(参考): ${mbtiRef.fullCode}「${mbtiRef.typeInfo.title}」`,
      `開放性:${s.O.score} / 誠実性:${s.C.score} / 外向性:${s.E.score} / 協調性:${s.A.score} / 繊細さ:${s.N.score}`,
      '#BigFive #性格診断 #16タイプ'
    ].join('\n');
  }

  return {
    getQuestionsForMode,
    getScoreBand,
    scoreAssessment,
    buildPersonalityProfile,
    buildMbtiReference,
    formatResultText,
    formatShareSnippet
  };
});
