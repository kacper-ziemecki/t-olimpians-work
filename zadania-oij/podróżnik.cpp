// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Podróżnik (pod) - VI OIG, etap I

    Obserwacje:
    1. Arkusz to prostokąt ograniczający całą trasę (razem z punktem startu): wysokość to
       max y - min y, szerokość to max x - min x.
    2. Dla jednego powtórzenia sekwencji liczymy przesunięcie (dx, dy) oraz najmniejsze i największe
       przesunięcie prefiksów. Powtórzenie nr j zaczyna się w punkcie start + j * (dx, dy), więc skrajne
       wartości osiągamy dla j = 0 albo j = k - 1 - nie trzeba symulować k powtórzeń.
    3. Trasa może mieć ~2 * 10^10 km - long long.
    Złożoność: O(liczba znaków).
*/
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
    long long x = 0, y = 0, minx = 0, maxx = 0, miny = 0, maxy = 0;
    for(int i = 0; i < n; i++){
        long long k;
        string s;
        cin >> k >> s;
        long long dx = 0, dy = 0, lx = 0, hx = 0, ly = 0, hy = 0; // jedno powtórzenie
        for(char c : s){
            if(c == 'N') dy++;
            else if(c == 'S') dy--;
            else if(c == 'E') dx++;
            else dx--;
            lx = min(lx, dx); hx = max(hx, dx);
            ly = min(ly, dy); hy = max(hy, dy);
        }
        maxx = max(maxx, x + max(0LL, (k - 1) * dx) + hx);
        minx = min(minx, x + min(0LL, (k - 1) * dx) + lx);
        maxy = max(maxy, y + max(0LL, (k - 1) * dy) + hy);
        miny = min(miny, y + min(0LL, (k - 1) * dy) + ly);
        x += k * dx;
        y += k * dy;
    }
    cout << maxy - miny << ' ' << maxx - minx << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
