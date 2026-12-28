// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Skoczek siega najwyzej dwie kolumny dalej, wiec wystarczy pamietac maski dwoch ostatnich kolumn (8 * 8 stanow).
// 2. Kolumny sasiednie: atakuja sie wiersze odlegle o 2 (czyli 1 i 3). Kolumny odlegle o 2: wiersze sasiednie.
// 3. dp[a][b] = (najwieksza liczba skoczkow, liczba ustawien), gdy ostatnie dwie kolumny maja maski a, b.
// 4. Liczba ustawien moze byc bardzo duza, wiec dodajemy ja pisemnie.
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

// dodawanie duzych liczb zapisanych jako cyfry od najmlodszej
string dodaj(const string &a, const string &b){
    string c;
    int r = 0;
    for(size_t i = 0; i < max(a.size(), b.size()) || r; i++){
        if(i < a.size()) r += a[i] - '0';
        if(i < b.size()) r += b[i] - '0';
        c += char('0' + r % 10);
        r /= 10;
    }
    return c;
}

void solve(){
    int n;
    cin >> n;
    // przed pierwsza kolumna stoja dwie puste
    vector<vector<pair<int,string>>> dp(8, vector<pair<int,string>>(8, {-1, "0"})), nowe, puste = dp;
    dp[0][0] = {0, "1"};

    // dorzuca kandydata (liczba skoczkow, liczba ustawien) do najlepszego wyniku
    auto popraw = [](pair<int,string> &p, int ile, const string &na_ile){
        if(ile > p.first) p = {ile, na_ile};
        else if(ile == p.first) p.second = dodaj(p.second, na_ile);
    };

    while(n--){
        int k;
        cin >> k;
        int zakaz = k ? 1 << (k - 1) : 0;
        nowe = puste;
        for(int a = 0; a < 8; a++) for(int b = 0; b < 8; b++){
            if(dp[a][b].first < 0) continue;
            for(int c = 0; c < 8; c++){
                if(c & zakaz) continue;
                if(((b << 2) | (b >> 2)) & c) continue;     // atak z poprzedniej kolumny
                if(((a << 1) | (a >> 1)) & c) continue;     // atak sprzed dwoch kolumn
                popraw(nowe[b][c], dp[a][b].first + __builtin_popcount(c), dp[a][b].second);
            }
        }
        swap(dp, nowe);
    }

    pair<int,string> wyn = {-1, "0"};
    for(auto &w : dp) for(auto &p : w) if(p.first >= 0) popraw(wyn, p.first, p.second);
    reverse(wyn.second.begin(), wyn.second.end());
    cout << wyn.first << ' ' << wyn.second << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
