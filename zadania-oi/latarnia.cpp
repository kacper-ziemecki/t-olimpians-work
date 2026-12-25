// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Promien jest wyznaczony przez d - punkt pierwszego trafienia w budynek C. Po j przelotach jest w punkcie j*d
//    (nieparzyste j to budynek C, parzyste to B), wiec promien dociera do j=J, gdy wszystkie j*d dla j<J leza w oknach.
// 2. Jesli swieci w okno B w punkcie J*d i J=q*2^a (q nieparzyste), to promien d'=q*d tez jest dobry i trafia tam po 2^a
//    przelotach: jego punkty j*d' to punkty jq*d, a jq ma te sama parzystosc co j. Wystarcza wiec J=2,4,8,...,1024.
// 3. Okna sa calkowite i (0,0) nie nalezy do okna B, wiec 2d ma jakas wspolrzedna >=1 i J<=2000.
// 4. Dla okna i oraz J dozwolone d tworza prostokat okno/J. Rekurencyjnie przecinamy go z oknami/j dla j=1,2,...,J-1
//    i konczymy po znalezieniu pierwszego niepustego przeciecia.
// 5. Brzegi okien nie odbijaja, wiec przeciecie musi miec dodatnie pole.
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

struct Rect{ double x1,y1,x2,y2; };
vector<Rect> win[2];                   // [0] - budynek B (parzyste j), [1] - budynek C (nieparzyste j)

// czy istnieje d w prostokacie r, dla ktorego punkty j*d,...,(J-1)*d leza w oknach
bool check(const Rect& r,int j,int J){
    if(j==J) return true;
    const double eps=1e-9*j;
    double a=r.x1*j,b=r.y1*j,c=r.x2*j,d=r.y2*j;
    for(auto& w:win[j%2]){
        double p=max(a,w.x1),q=max(b,w.y1),s=min(c,w.x2),t=min(d,w.y2);
        if(p+eps<s && q+eps<t && check({p/j,q/j,s/j,t/j},j+1,J)) return true;
    }
    return false;
}

void solve(){
    int n,m;
    cin>>n>>m;
    win[0].resize(n);
    win[1].resize(m);
    for(auto& v:win) for(auto& w:v) cin>>w.x1>>w.y1>>w.x2>>w.y2;
    vector<int> res;
    for(int i=0;i<n;i++){
        Rect w=win[0][i];
        for(int J=2;J<=2000;J*=2) if(check({w.x1/J,w.y1/J,w.x2/J,w.y2/J},1,J)){
            res.pb(i+1);
            break;
        }
    }
    cout<<res.size()<<'\n';
    for(int i=0;i<(int)res.size();i++) cout<<res[i]<<(i+1<(int)res.size()?' ':'\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
