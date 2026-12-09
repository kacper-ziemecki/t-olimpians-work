// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Gumka do mazania (gum) - VI OIG, etap III

    Obserwacje:
    1. Imię musi być wspólnym podciągiem wszystkich słów, a chcemy największego leksykograficznie.
    2. Zachłannie: najpierw bierzemy jak najwięcej liter 'z' (tyle, ile ma słowo z najmniejszą ich
       liczbą), przesuwając się w każdym słowie za ostatnią użytą literę; potem 'y' itd.
       Wynik jest nierosnący, a każda wcześniejsza większa litera jest lepsza niż cokolwiek dalej.
    3. Liczniki liter w pozostałych sufiksach słów pozwalają policzyć minimum w O(N) na literę,
       a przesuwanie wskaźników kosztuje łącznie O(suma długości).
    4. Jeśli wynik jest mniejszy od "bitek", wypisujemy "bitek".
    Złożoność: O(suma długości + 26 N).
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
    vector<string> s(n);
    for(auto &x : s) cin >> x;
    vector<array<int, 26>> cnt(n); // liczba liter w sufiksie od poz[i]
    for(int i = 0; i < n; i++){
        cnt[i].fill(0);
        for(char c : s[i]) cnt[i][c - 'a']++;
    }
    vector<int> poz(n, 0);
    string wynik;
    for(int c = 25; c >= 0; c--){
        int k = INT_MAX;
        for(int i = 0; i < n; i++) k = min(k, cnt[i][c]);
        if(k == 0) continue;
        wynik += string(k, 'a' + c);
        for(int i = 0; i < n; i++){ // przesuwamy się za k-te wystąpienie litery c
            int ile = 0;
            while(ile < k){
                int x = s[i][poz[i]++] - 'a';
                cnt[i][x]--;
                if(x == c) ile++;
            }
        }
    }
    cout << (wynik < "bitek" ? string("bitek") : wynik) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
