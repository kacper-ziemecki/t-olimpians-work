// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kod PIN pasuje do nagrania, gdy po sklejeniu jednakowych cyfr obok siebie jest jego podciagiem (stojac nad klawiszem mozna go nacisnac wiele razy).
// 2. Dla kazdego nagrania liczymy nast[i][c] - pierwsza pozycje >= i z cyfra c. Ta sama cyfra pod rzad nie przesuwa pozycji, wiec powtorzenia dzialaja same.
// 3. Kody budujemy cyfra po cyfrze i porzucamy, gdy ktorejs juz nie ma dalej w nagraniu.
// 4. Liczymy kody, ktore pasuja do wszystkich nagran.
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

int nast[10001][10], ile[10000];

void solve(){
    int n, wyn = 0;
    cin >> n;
    for(int z = 0; z < n; z++){
        int t;
        string s;
        cin >> t >> s;
        t = s.size();
        for(int c = 0; c < 10; c++) nast[t][c] = -1;
        for(int i = t - 1; i >= 0; i--){
            memcpy(nast[i], nast[i + 1], sizeof nast[i]);
            nast[i][s[i] - '0'] = i;
        }
        // kolejne cyfry kodu i ich najwczesniejsze pozycje
        for(int a = 0; a < 10; a++) if(int p = nast[0][a]; p >= 0)
            for(int b = 0; b < 10; b++) if(int q = nast[p][b]; q >= 0)
                for(int c = 0; c < 10; c++) if(int r = nast[q][c]; r >= 0)
                    for(int d = 0; d < 10; d++) if(nast[r][d] >= 0) ile[a * 1000 + b * 100 + c * 10 + d]++;
    }
    for(int x : ile) wyn += x == n;
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
