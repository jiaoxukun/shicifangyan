
import os
import requests
import dashscope

# 1. 设置您的API Key
# 重要：请将您的API Key设置为环境变量 'DASHSCOPE_API_KEY'，或直接替换下方的字符串。
# 获取API Key：https://help.aliyun.com/zh/model-studio/get-api-key
dashscope.api_key = os.getenv('DASHSCOPE_API_KEY', 'sk-e86fbee45ff940799f573a6edd03ccb7')  # 优先从环境变量读取

# 2. 准备要转换的文本和参数
text_to_synthesize = "大家好，欢迎使用通义千问语音合成服务。今天的天气真不错！"
output_audio_file = "output_audio.wav"  # 定义保存音频的本地文件名
selected_voice = "Rocky"  # 可选音色，例如：Zhiyuan, Zhiqiang, Zhihe, Zhibei, Cherry 等

# 3. 调用Qwen-TTS API生成语音
try:
    response = dashscope.audio.synthesis.call(
        model="qwen3-tts-flash",  # 使用基础TTS模型
        text=text_to_synthesize,
        voice=selected_voice,
        sample_rate=48000,  # 设置采样率，例如 48000
        format="wav"        # 设置输出音频格式，例如 "wav", "mp3"
    )
    
    # 4. 检查响应并保存文件
    if response.status_code == 200:
        # 方式一：如果响应直接包含音频内容，使用这种方式保存
        with open(output_audio_file, 'wb') as f:
            f.write(response.output.audio)  # 或者可能是 response.audio
        print(f"✅ 音频文件已成功保存至：{output_audio_file}")
        
    else:
        print(f"❌ 语音合成请求失败。状态码: {response.status_code}, 信息: {response.message}")

except Exception as e:
    print(f"❌ 在调用API过程中发生错误: {e}")


    #!/usr/bin/env python3
        "今天天气晴朗，微风和煦，正是外出散步的好时光。",
        "学习新知识，探索未知领域，是人类进步的不竭动力。",
    ]
    
    # 音色选项
    voice_options = get_voice_options()
    model_options = get_model_options()
    
    print(f"\n📊 可用音色选项:")
    for key, option in voice_options.items():
        print(f"  {key}. {option['name']} - {option['desc']}")
    
    print(f"\n🤖 可用模型选项:")
    for key, option in model_options.items():
        print(f"  {key}. {option['name']} - {option['desc']}")
    
    # 使用默认配置进行测试
    print(f"\n🚀 开始语音合成测试...")
    
    success_count = 0
    for i, text in enumerate(test_texts[:1], 1):  # 只测试第一个文本
        output_file = f"output_audio_{i}.wav"
        
        # 使用默认配置
        success = synthesize_speech(
            text=text,
            output_file=output_file,
            voice="zhitian_emo",  # 默认音色
            model="sambert-zhichu-v1"  # 默认模型
        )
        
        if success:
            success_count += 1
    
    # 输出结果
    print(f"\n" + "=" * 60)
    if success_count > 0:
        print(f"✅ 测试完成！成功合成 {success_count} 个音频文件")
        print(f"\n📁 文件保存在当前目录：")
        for i in range(1, success_count + 1):
            file_path = f"output_audio_{i}.wav"
            if os.path.exists(file_path):
                file_size = os.path.getsize(file_path) / 1024
                print(f"  - {file_path} ({file_size:.1f} KB)")
        
        print(f"\n🎵 您可以使用以下方式播放音频：")
        print(f"   macOS: afplay {file_path}")
        print(f"   Linux: aplay {file_path} 或 mpv {file_path}")
        print(f"   Windows: 双击文件或用媒体播放器打开")
    else:
        print(f"❌ 测试失败，请检查API Key和网络连接")
    
    print(f"\n💡 提示：")
    print(f"1. 要使用其他音色，请修改代码中的voice参数")
    print(f"2. 要使用其他模型，请修改代码中的model参数")
    print(f"3. 要合成自定义文本，请修改test_texts列表")
    print("=" * 60)

if __name__ == "__main__":
    main()
