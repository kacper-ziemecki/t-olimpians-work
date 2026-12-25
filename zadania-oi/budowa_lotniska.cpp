// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Jesli da sie zbudowac pasy dlugosci k, to da sie tez krotsze, wiec dlugosc wyszukujemy binarnie.
// 2. Rozwazamy maksymalne ciagi wolnych pol dlugosci co najmniej k, osobno w wierszach i w kolumnach.
// 3. Dwa takie ciagi w tym samym kierunku albo jeden dlugosci co najmniej 2k daja od razu dwa rozlaczne pasy.
// 4. W przeciwnym razie zostaje najwyzej jeden ciag poziomy i jeden pionowy. Przecinaja sie w jednym polu, wiec wystarczy sprobowac skrajnych polozen obu pasow.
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

int n, m;
vector<string> g[2]; // plansza i plansza transponowana

struct Seg{ int row, beg, len; };

// ile pasow dlugosci k miesci sie w wierszach planszy (najwyzej 2); s = jedyny dlugi ciag
int count_runs(const vector<string>& a, int k, Seg& s){
    int res = 0;
    for(int i = 0; i < n; i++){
        for(int j = 0; j < n; j++){
            if(a[i][j] == 'X') continue;
            int e = j;
            while(e < n && a[i][e] == '.') e++;
            if(e - j >= k){
                s = {i, j, e - j};
                res += (e - j) / k;
                if(res >= 2) return 2;
            }
            j = e;
        }
    }
    return res;
}

bool can(int k){
    Seg h{}, v{};
    int a = count_runs(g[0], k, h);
    if(a >= m) return true;
    int b = count_runs(g[1], k, v);
    if(b >= m) return true;
    if(!a || !b) return false;
    // skrajne polozenia pasa poziomego i pionowego
    for(int x : {h.beg, h.beg + h.len - k}){
        for(int y : {v.beg, v.beg + v.len - k}){
            bool cross = x <= v.row && v.row < x + k && y <= h.row && h.row < y + k;
            if(!cross) return true;
        }
    }
    return false;
}

void solve(){
    cin >> n >> m;
    g[0].resize(n);
    g[1].assign(n, string(n, '.'));
    for(int i = 0; i < n; i++){
        cin >> g[0][i];
        for(int j = 0; j < n; j++) g[1][j][i] = g[0][i][j];
    }
    int lo = 0, hi = n;
    while(lo < hi){
        int mid = (lo + hi + 1) / 2;
        if(can(mid)) lo = mid;
        else hi = mid - 1;
    }
    cout << lo << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
