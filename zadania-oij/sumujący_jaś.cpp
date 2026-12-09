// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Sumujący Jaś (sum) - I OIG, etap I

    Obserwacje:
    1. Liczby mają do 100 cyfr przed i po przecinku, więc liczymy na tablicy cyfr
       w zapisie stałoprzecinkowym: pozycja i odpowiada 10^(i - 100).
    2. Cyfry każdej liczby dodajemy ze znakiem liczby, a na końcu normalizujemy przeniesienia
       (także ujemne). Ujemne przeniesienie z najwyższej pozycji oznacza ujemną sumę - wtedy
       negujemy cyfry i normalizujemy ponownie, pamiętając o znaku.
    3. Najkrótszy zapis: bez zer wiodących (zostaje co najmniej "0"), bez zer końcowych
       po przecinku, bez przecinka dla liczby całkowitej, bez "+" i bez "-0".
    Złożoność: O(N * D), D - liczba cyfr.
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
    const int F = 100, L = 220; // S[i] - cyfra przy 10^(i - F)
    vector<long long> S(L, 0);
    for(int t = 0; t < n; t++){
        string s;
        cin >> s;
        int znak = 1, p = 0;
        if(s[0] == '+' || s[0] == '-'){
            if(s[0] == '-') znak = -1;
            p = 1;
        }
        size_t k = s.find_first_of(",.", p);
        string cal = s.substr(p, k == string::npos ? string::npos : k - p);
        string ul = (k == string::npos ? "" : s.substr(k + 1));
        int c = cal.size();
        for(int i = 0; i < c; i++) S[F + c - 1 - i] += znak * (cal[i] - '0');
        for(int i = 0; i < (int)ul.size(); i++) S[F - 1 - i] += znak * (ul[i] - '0');
    }
    auto normuj = [&](){ // cyfry do [0, 9], zwraca przeniesienie z najwyższej pozycji
        long long c = 0;
        for(int i = 0; i < L; i++){
            long long v = S[i] + c, d = ((v % 10) + 10) % 10;
            c = (v - d) / 10;
            S[i] = d;
        }
        return c;
    };
    bool ujemna = false;
    if(normuj() < 0){
        ujemna = true;
        for(auto &v : S) v = -v;
        normuj();
    }
    int hi = L - 1, lo = 0;
    while(hi > F && S[hi] == 0) hi--;
    while(lo < F && S[lo] == 0) lo++;
    string out;
    for(int i = hi; i >= F; i--) out += char('0' + S[i]);
    if(lo < F){
        out += ',';
        for(int i = F - 1; i >= lo; i--) out += char('0' + S[i]);
    }
    if(ujemna && out != "0") out = "-" + out;
    cout << out << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
