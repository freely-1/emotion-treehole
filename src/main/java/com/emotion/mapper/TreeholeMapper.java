package com.emotion.mapper;
/* A任务：树洞数据访问接口 */
import com.emotion.entity.Treehole;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface TreeholeMapper {

    int insert(Treehole treehole);

    List<Treehole> selectByTagId(@Param("tagId") Integer tagId,
                                 @Param("sortType") Integer sortType,
                                 @Param("offset") Integer offset,
                                 @Param("limit") Integer limit);

    // 【确认有这个方法】
    List<Treehole> selectAll(@Param("sortType") Integer sortType,
                             @Param("offset") Integer offset,
                             @Param("limit") Integer limit);

    Treehole selectById(Long holeId);

    int updateLikeCount(@Param("holeId") Long holeId, @Param("delta") Integer delta);

    int updateCommentCount(@Param("holeId") Long holeId, @Param("delta") Integer delta);

    int updateCollectCount(@Param("holeId") Long holeId, @Param("delta") Integer delta);

    int updateShareCount(@Param("holeId") Long holeId, @Param("delta") Integer delta);

    List<Treehole> selectByUserId(@Param("userId") Long userId,
                                  @Param("offset") Integer offset,
                                  @Param("limit") Integer limit);
}