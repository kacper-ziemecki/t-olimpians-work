// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zmiennoliterowe słowo II (zmi) - XV OIJ, I etap

    Obserwacje:
    1. Liczba wyborów pozycji: ustalamy środkową pozycję j. Lewą literę wybieramy spośród
       liter przed j różnych od s_j, prawą - spośród liter za j różnych od s_j (lewa i prawa
       mogą być równe). Wynik = suma po j iloczynów tych liczności (long long).
    2. Liczba różnych słów: słowo abc (a != b, b != c) da się uzyskać <=> istnieje wystąpienie b
       ściśle między PIERWSZYM wystąpieniem a i OSTATNIM wystąpieniem c.
       Sprawdzamy wszystkie 26^3 trójek - wyszukiwaniem binarnym na pozycjach litery b.
    Złożoność: O(n + 26^3 log n).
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
    string s;
    cin >> s;
    int n = s.size();
    vector<long long> before(26, 0), total(26, 0);
    vector<vector<int>> pos(26);
    vector<int> first(26, -1), last(26, -1);
    for(int i = 0; i < n; i++){
        int c = s[i] - 'a';
        total[c]++;
        pos[c].pb(i);
        if(first[c] == -1) first[c] = i;
        last[c] = i;
    }

    // obs. 1
    long long ways = 0;
    for(int j = 0; j < n; j++){
        int c = s[j] - 'a';
        long long lewo = j - before[c];                        // litery przed j różne od s_j
        long long prawo = (n - 1 - j) - (total[c] - before[c] - 1); // litery za j różne od s_j
        ways += lewo * prawo;
        before[c]++;
    }

    // obs. 2
    long long words = 0;
    for(int b = 0; b < 26; b++){
        if(pos[b].empty()) continue;
        for(int a = 0; a < 26; a++){
            if(a == b || first[a] == -1) continue;
            // pierwsze wystąpienie b za pierwszym a
            auto it = upper_bound(pos[b].begin(), pos[b].end(), first[a]);
            if(it == pos[b].end()) continue;
            for(int c = 0; c < 26; c++)
                if(c != b && last[c] > *it) words++;
        }
    }
    cout << ways << ' ' << words << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
