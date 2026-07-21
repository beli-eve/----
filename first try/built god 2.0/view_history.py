import json

# =============================================================================
# 历史战报检阅系统
# 功能：读取并展示 god_data.json 中的所有历史记录
# =============================================================================

# 1. 连接档案库
file_path = "god_data.json"

try:
    with open(file_path, "r", encoding="utf-8") as f:
        # 一次性读取 JSON 里存储的所有历史列表
        history_data = json.load(f)
    
    # 检查是否有记录
    if not history_data:
        print("⚠️ 警告：档案库为空，请先运行记录程序！")
    else:
        print(f"🎖️ 统帅！档案库接入成功，正在检索历史战报（共 {len(history_data)} 条）...")
        
        # 计算总体统计数据
        total_records = len(history_data)
        total_completed = sum(record.get('completed_count', 0) for record in history_data)
        total_tasks = sum(record.get('total_tasks', 0) for record in history_data)
        overall_success_rate = (total_completed / total_tasks * 100) if total_tasks > 0 else 0
        
        # 显示总体统计
        print("\n" + "=" * 60)
        print("📊 造神计划 总体战报统计")
        print("=" * 60)
        print(f"📅 总记录天数：{total_records} 天")
        print(f"✅ 总完成任务：{total_completed} / {total_tasks}")
        print(f"🏆 总体成功率：{overall_success_rate:.1f}%")
        print("=" * 60)

        # 2. 战术回放：使用循环，把每一条记录都展示出来
        # 按时间倒序显示（最新的在前）
        for index, record in enumerate(reversed(history_data), start=1):
            # 获取数据，使用 get() 方法提供默认值，防止键不存在
            date = record.get('date', '未知日期')
            timestamp = record.get('timestamp', '未知时间')
            success_rate = record.get('success_rate', 0)
            completed_count = record.get('completed_count', 0)
            total_tasks = record.get('total_tasks', 0)
            tasks = record.get('tasks', {})  # 任务详情是字典格式
            
            # 计算显示用的成功率百分比
            display_rate = f"{success_rate * 100:.0f}%" if isinstance(success_rate, float) else str(success_rate)
            
            # 显示单条记录
            print("\n" + "-" * 50)
            print(f"📋 战报 #{total_records - index + 1}")  # 从最新开始编号
            print("-" * 50)
            print(f"📅 日期: {date}")
            print(f"⏰ 时间: {timestamp}")
            print(f"✅ 完成任务: {completed_count}/{total_tasks}")
            print(f"📊 成功率: {display_rate}")
            
            # 显示详细任务记录
            if tasks:
                print("\n🔍 任务详情：")
                for task_name, completed in tasks.items():
                    # 根据布尔值选择图标
                    icon = "✅ 已攻克" if completed else "❌ 未攻克"
                    print(f"   {task_name}: {icon}")
            else:
                print("\n🔍 任务详情：暂无记录")
            
            print("-" * 50)

except FileNotFoundError:
    print("❌ 错误：档案库不存在，请先运行记录程序！")
except json.JSONDecodeError:
    print("❌ 错误：档案库格式损坏，请检查 god_data.json 文件！")
except Exception as e:
    print(f"⚡ 系统故障：{e}")

input("\n🎉 检阅完毕，按回车键撤离指挥部...")
