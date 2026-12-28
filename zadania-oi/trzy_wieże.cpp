// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dla prefiksu i niech A=(B-S, S-C, C-B). Fragment (j,i] jest dobry, gdy A[j] i A[i] roznia sie na kazdej z 3 pozycji
//    (a fragment jednokolorowy jest dobry zawsze).
// 2. Dla kazdego i chcemy najmniejszego dobrego j. Pamietamy tylko prefiksy potrzebne: j jest potrzebny, jesli istnieje
//    trojka, ktora koliduje ze wszystkimi pamietanymi, a z j nie.
// 3. Z twierdzenia Bollobasa (wersja skosna) potrzebnych prefiksow jest najwyzej C(6,3)=20, wiec przegladamy je wszystkie.
// 4. Trojki kolidujace ze wszystkimi pamietanymi budujemy rekurencyjnie: dla pierwszego niekolidujacego prefiksu ustalamy
//    jedna z 3 wspolrzednych. Takich czesciowych trojek jest najwyzej 27.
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

const int NONE=1e9;
typedef array<int,3> A3;
vector<pair<int,A3>> keep_;  // potrzebne prefiksy
vector<A3> hit;              // czesciowe trojki kolidujace ze wszystkimi potrzebnymi (NONE - dowolna wspolrzedna)

bool differ(const A3& a,const A3& b){
    return a[0]!=b[0] && a[1]!=b[1] && a[2]!=b[2];
}
void build(A3 h){
    for(auto& k:keep_) if(differ(h,k.second)){
        for(int t=0;t<3;t++) if(h[t]==NONE){
            A3 g=h;
            g[t]=k.second[t];
            build(g);
        }
        return;
    }
    hit.pb(h);
}

void solve(){
    int n;
    string s;
    cin>>n>>s;
    int c[3]={0,0,0},res=0,run=0;
    hit.pb({NONE,NONE,NONE});
    for(int i=0;i<=n;i++){
        if(i){
            c[s[i-1]=='B' ? 0 : s[i-1]=='S' ? 1 : 2]++;
            run=i>1 && s[i-2]==s[i-1] ? run+1 : 1;
            res=max(res,run);
        }
        A3 a={c[0]-c[1],c[1]-c[2],c[2]-c[0]};
        for(auto& k:keep_) if(differ(a,k.second)){
            res=max(res,i-k.first);
            break;
        }
        for(auto& h:hit) if(differ(a,h)){
            keep_.pb({i,a});
            hit.clear();
            build({NONE,NONE,NONE});
            break;
        }
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
