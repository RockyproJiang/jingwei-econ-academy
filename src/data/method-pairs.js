/* 高数（B1 / B2）讲解章「方法 ↔ 例题」配对表
 *
 * 键 = 讲解课 lessonId
 * 值 = 数组，长度与 keyPoints 对齐；每项是该方法的配例题下标（examples 数组下标），
 *      无合适例题时填 -1（该条方法只给要点，不强行凑题）。
 *
 * 设计原则（对应"会用、看懂"）：一个方法紧跟一道题，看完方法立刻看它怎么落地，
 * 不做推导深挖；配不上的方法宁可留空，也不拿不相关的题充数。
 */
export const MATH_METHOD_EX = {
  /* ===== 高等数学 B1 ===== */
  // 第一章 函数与极限
  'calb1-le1': [0, 1, 2, 3],
  // 第二章 导数与微分（可导性→例2；链式/幂指→例1；微分→例3、例4）
  'calb1-le2': [1, 0, -1, 2],
  // 第三章 中值定理与导数应用
  'calb1-le3': [0, 1, 2, 3],
  // 第四章 不定积分
  'calb1-le4': [0, 1, 2, 3],

  /* ===== 高等数学 B2 ===== */
  // 第五章 微分方程（识别类型→例1；二阶常系数→例3；三查→例2；应用→例4）
  'calb2-le1': [0, 2, 1, 3],
  // 第六章 定积分（换元换限→例1；对称奇偶→例3；应用→例4；变上限→例2）
  'calb2-le2': [0, 2, 3, 1],
  // 第七章 多元微积分（可微链→例1；极值→例3；二重积分→例4；隐函数→例2）
  'calb2-le3': [0, 2, 3, 1],
  // 第八章 无穷级数（通项/任意项→例1、例2；幂级数 R→例3；展开求和→例4）
  'calb2-le4': [0, 1, 2, 3],
}

/* 一条方法可以配多道例题时用这个（值为数组） */
export const MATH_METHOD_EX_MULTI = {
  'calb2-le4': { 0: [0, 1] },
}

export const pairFor = (lessonId, kpIndex) => {
  const multi = MATH_METHOD_EX_MULTI[lessonId]?.[kpIndex]
  if (Array.isArray(multi)) return multi
  const one = MATH_METHOD_EX[lessonId]?.[kpIndex]
  return Number.isInteger(one) && one >= 0 ? [one] : []
}
