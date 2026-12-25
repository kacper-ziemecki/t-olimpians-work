// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazdy trojkat liczymy przy jego najmniejszym punkcie (wedlug x, potem y). Pozostale punkty leza wtedy
//    w jednej polplaszczyznie, wiec mozna je posortowac katowo wzgledem tego punktu.
// 2. Podwojone pole to iloczyn wektorowy; w kolejnosci katowej wszystkie iloczyny maja ten sam znak.
// 3. Suma po poprzednich wektorach u iloczynow u x v = (suma u) x v, wiec wystarcza sumy prefiksowe.
// 4. Wszystko na liczbach calkowitych, na koncu dzielimy przez 2. Zlozonosc O(n^2 log n).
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
    vector<pair<int,int>> p(n),v;
    for(auto &q:p) cin >> q.first >> q.second;
    sort(p.begin(),p.end());
    long long S=0;
    for(int i=0;i<n;i++){
        v.clear();
        for(int j=i+1;j<n;j++) v.pb({p[j].first-p[i].first,p[j].second-p[i].second});
        sort(v.begin(),v.end(),[](const pair<int,int> &a,const pair<int,int> &b){
            return a.first*b.second>a.second*b.first;
        });
        long long X=0,Y=0;
        for(auto &q:v){
            S+=X*q.second-Y*q.first;
            X+=q.first; Y+=q.second;
        }
    }
    cout << S/2 << '.' << (S%2 ? 5 : 0) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
