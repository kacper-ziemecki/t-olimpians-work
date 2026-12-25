// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Klocek i z liczba a trafi na swoje miejsce, gdy usuniemy pod nim dokladnie i-a klockow.
// 2. Klocki i1<i2<... moga byc naraz na miejscach, gdy i-a jest nieujemne i niemalejace oraz a rosnie
//    (wtedy miedzy nimi wystarczy klockow do usuniecia).
// 3. Z tych dwoch warunkow wynika i1<i2, wiec sortujemy po (i-a, a) i szukamy najdluzszego rosnacego
//    podciagu po a w O(n log n).
// 4. Odtwarzamy podciag i przed kazdym wybranym klockiem usuwamy tyle klockow, ile brakuje.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

void solve(){
    int n;
    cin >> n;
    vector<array<int,3>> v;                // i-a, a, i
    for(int i=1,a;i<=n;i++){
        cin >> a;
        if(a<=i) v.pb({i-a,a,i});
    }
    sort(v.begin(),v.end());
    vector<int> best,id,par(v.size(),-1);  // best[k] = najmniejszy koniec podciagu dlugosci k+1
    for(size_t j=0;j<v.size();j++){
        int k=lower_bound(best.begin(),best.end(),v[j][1])-best.begin();
        if(k==(int)best.size()) best.pb(0), id.pb(0);
        best[k]=v[j][1];
        id[k]=j;
        if(k) par[j]=id[k-1];
    }
    vector<int> way,res;
    if(!id.empty()) for(int j=id.back();j!=-1;j=par[j]) way.pb(j);
    reverse(way.begin(),way.end());
    int last=0;                            // ostatni wybrany klocek
    for(int j:way){
        for(int i=last+1;(int)res.size()<v[j][0];i++) res.pb(i);
        last=v[j][2];
    }
    cout << res.size() << endl;
    for(size_t i=0;i<res.size();i++) cout << (i?" ":"") << res[i];
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
