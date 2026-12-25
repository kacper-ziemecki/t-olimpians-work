// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Najlepsza dzialke mozna przesunac tak, zeby prawy bok przechodzil przez samorodek.
// 2. Sortujemy samorodki po x i trzymamy te, ktore mieszcza sie w pasie szerokosci s.
// 3. Samorodek o wysokosci y liczy sie dla dolnych bokow od y - w do y, wiec dodaje 1 na tym przedziale.
// 4. Drzewo przedzialowe dodaje na przedziale i pamieta maksimum.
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

const int M = 1 << 17, PRZES = 40000; // przesuniecie, zeby y - w bylo nieujemne
int mx[2 * M], dod[2 * M];

void dodaj(int v, int l, int r, int a, int b, int x){
    if(a <= l && r <= b){
        mx[v] += x;
        dod[v] += x;
        return;
    }
    int s = (l + r) / 2;
    if(a <= s) dodaj(2 * v, l, s, a, b, x);
    if(b > s) dodaj(2 * v + 1, s + 1, r, a, b, x);
    mx[v] = max(mx[2 * v], mx[2 * v + 1]) + dod[v];
}

void solve(){
    int s, w, n;
    cin >> s >> w >> n;
    vector<pair<int,int>> p(n);
    for(auto &q : p) cin >> q.first >> q.second;
    sort(p.begin(), p.end());
    int wyn = 0, i = 0; // i - pierwszy samorodek w pasie
    for(auto &q : p){
        int y = q.second + PRZES;
        dodaj(1, 0, M - 1, y - w, y, 1);
        while(p[i].first < q.first - s){
            y = p[i++].second + PRZES;
            dodaj(1, 0, M - 1, y - w, y, -1);
        }
        wyn = max(wyn, mx[1]);
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
